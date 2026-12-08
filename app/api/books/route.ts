import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapBookRow } from "@/lib/services/supabase-mappers";
import { BOOKS } from "@/lib/books";
import { bookToBookDocument } from "@/lib/store-helpers";
import { BookDocument } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
    const category = searchParams.get("category")?.trim() || "";
    const q = searchParams.get("q")?.trim().toLowerCase() || "";
    const sort = searchParams.get("sort") || "featured";
    const featuredOnly = searchParams.get("featured") === "true";

    let allBooks: BookDocument[] = [];
    let source: "supabase" | "demo" = "demo";

    if (isSupabaseAdminConfigured()) {
      const supabase = getSupabaseAdmin();
      let query = supabase.from("books").select("*").eq("active", true);
      if (category && category !== "All") query = query.eq("category", category);
      if (featuredOnly) query = query.eq("featured", true);
      const { data, error } = await query;
      if (error) throw error;
      source = "supabase";
      allBooks = (data || []).map(mapBookRow);
    } else {
      allBooks = BOOKS.map(bookToBookDocument).filter((b) => {
        if (!b.active) return false;
        if (category && category !== "All" && b.category !== category) return false;
        if (featuredOnly && !b.featured) return false;
        return true;
      });
    }

    if (q) {
      allBooks = allBooks.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.publisher || "").toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          (b.isbn || "").toLowerCase().includes(q) ||
          (b.sku || "").toLowerCase().includes(q)
      );
    }

    if (sort === "price-asc") {
      allBooks.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      allBooks.sort((a, b) => b.price - a.price);
    } else if (sort === "discount") {
      allBooks.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    } else if (sort === "rating") {
      allBooks.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      allBooks.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    const total = allBooks.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = allBooks.slice(start, start + limit);

    return NextResponse.json({
      items,
      total,
      page: safePage,
      limit,
      totalPages,
      source,
    });
  } catch (error) {
    console.error("GET /api/books error:", error);
    return NextResponse.json({ error: "Failed to load books." }, { status: 500 });
  }
}
