import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logSupabaseAdminActivity, requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { bookDocToRow, mapBookRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";
import { BookDocument } from "@/lib/types";

const DAILY_BOOK_ENTRY_LIMIT = 15;

function getUtcDayStartIso(): string {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return start.toISOString();
}

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "all";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("books")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (status === "active") query = query.eq("active", true);
    if (status === "archived") query = query.eq("active", false);
    if (category && category !== "All") query = query.eq("category", category);
    if (q) {
      const safe = q.replace(/[%_,]/g, "");
      if (safe) {
        query = query.or(
          `title.ilike.%${safe}%,author.ilike.%${safe}%,isbn.ilike.%${safe}%,sku.ilike.%${safe}%`
        );
      }
    }

    const [{ data, error, count }, { count: todayCount }] = await Promise.all([
      query.range(from, to),
      supabase
        .from("books")
        .select("id", { count: "exact", head: true })
        .gte("created_at", getUtcDayStartIso()),
    ]);
    if (error) throw error;

    const total = count ?? 0;
    const books = (data || []).map(mapBookRow);

    return NextResponse.json({
      items: books,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      createdToday: todayCount ?? 0,
      dailyLimit: DAILY_BOOK_ENTRY_LIMIT,
    });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load books.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();

    const { count: todayCount, error: countError } = await supabase
      .from("books")
      .select("id", { count: "exact", head: true })
      .gte("created_at", getUtcDayStartIso());
    if (countError) throw countError;

    if ((todayCount ?? 0) >= DAILY_BOOK_ENTRY_LIMIT) {
      return NextResponse.json(
        {
          error: `Daily limit reached: maximum ${DAILY_BOOK_ENTRY_LIMIT} books can be added per day.`,
          createdToday: todayCount,
          dailyLimit: DAILY_BOOK_ENTRY_LIMIT,
        },
        { status: 429 }
      );
    }

    const body = await req.json();

    const title = String(body.title || "").trim();
    const author = String(body.author || "").trim();
    const category = String(body.category || "").trim();
    const price = Number(body.price);
    const mrp = Number(body.mrp || body.originalPrice || price);
    const stockQuantity = Math.max(0, Math.floor(Number(body.stockQuantity || 0)));

    if (!title || !author || !category || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Title, author, category, and valid price are required." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const id = body.id ? String(body.id) : `bk-${crypto.randomBytes(6).toString("hex")}`;
    const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

    const bookDoc: BookDocument = {
      id,
      title,
      subtitle: String(body.subtitle || "").trim(),
      arabicTitle: String(body.arabicTitle || "").trim(),
      author,
      translator: String(body.translator || "").trim(),
      publisher: String(body.publisher || "").trim(),
      category,
      price,
      originalPrice: mrp,
      mrp,
      discount,
      rating: Number(body.rating || 4.8),
      reviewCount: Number(body.reviewCount || 0),
      language: String(body.language || "English"),
      pages: Math.max(0, Math.floor(Number(body.pages || 0))),
      binding: String(body.binding || "Hardcover"),
      isbn: String(body.isbn || "").trim(),
      sku: String(body.sku || id.toUpperCase()).trim(),
      dimensions: String(body.dimensions || "").trim(),
      edition: String(body.edition || "").trim(),
      stockQuantity,
      reservedQuantity: 0,
      availableStock: stockQuantity,
      featured: Boolean(body.featured),
      bestseller: Boolean(body.bestseller),
      newArrival: body.newArrival !== undefined ? Boolean(body.newArrival) : true,
      dealOfTheDay: Boolean(body.dealOfTheDay),
      active: body.active !== undefined ? Boolean(body.active) : true,
      coverImage: String(body.coverImage || "").trim(),
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      description: String(body.description || "").trim(),
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      createdAt: now,
      updatedAt: now,
    };

    const { error } = await supabase.from("books").insert(bookDocToRow(bookDoc));
    if (error) throw error;

    if (stockQuantity > 0) {
      await supabase.from("inventory_logs").insert({
        id: `log_${crypto.randomBytes(8).toString("hex")}`,
        book_id: bookDoc.id,
        book_title: bookDoc.title,
        type: "new_stock",
        quantity_delta: stockQuantity,
        reserved_delta: 0,
        stock_before: 0,
        stock_after: stockQuantity,
        reserved_before: 0,
        reserved_after: 0,
        note: "Initial stock added on book creation",
        performed_by: admin.email,
        created_at: now,
      });
    }

    await logSupabaseAdminActivity({
      action: "CREATE_BOOK",
      targetType: "book",
      targetId: bookDoc.id,
      summary: `Created book "${bookDoc.title}" with stock ${stockQuantity}`,
      performedBy: admin.email,
    });

    return NextResponse.json({ book: bookDoc }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Failed to create book.");
  }
}
