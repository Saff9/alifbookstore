import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logSupabaseAdminActivity, requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapBookRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";
import { deleteCloudinaryImagesByUrls } from "@/lib/cloudinary/server";
import { InventoryLogType } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const { data: existingRow } = await supabase
      .from("books")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!existingRow) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    const existing = mapBookRow(existingRow);
    const now = new Date().toISOString();
    const nextPrice = body.price !== undefined ? Number(body.price) : existing.price;
    const nextMrp =
      body.mrp !== undefined
        ? Number(body.mrp)
        : body.originalPrice !== undefined
        ? Number(body.originalPrice)
        : existing.mrp;
    const nextDiscount =
      nextMrp > nextPrice ? Math.round(((nextMrp - nextPrice) / nextMrp) * 100) : 0;

    const stockBefore = Number(existing.stockQuantity || 0);
    const reservedBefore = Number(existing.reservedQuantity || 0);
    const nextStock =
      body.stockQuantity !== undefined
        ? Math.max(reservedBefore, Math.floor(Number(body.stockQuantity)))
        : stockBefore;
    const stockDelta = nextStock - stockBefore;

    const updates: Record<string, unknown> = {
      ...(body.title !== undefined && { title: String(body.title).trim() }),
      ...(body.subtitle !== undefined && { subtitle: String(body.subtitle).trim() }),
      ...(body.arabicTitle !== undefined && { arabic_title: String(body.arabicTitle).trim() }),
      ...(body.author !== undefined && { author: String(body.author).trim() }),
      ...(body.translator !== undefined && { translator: String(body.translator).trim() }),
      ...(body.publisher !== undefined && { publisher: String(body.publisher).trim() }),
      ...(body.category !== undefined && { category: String(body.category).trim() }),
      ...(body.language !== undefined && { language: String(body.language).trim() }),
      ...(body.binding !== undefined && { binding: String(body.binding).trim() }),
      ...(body.pages !== undefined && { pages: Math.max(0, Math.floor(Number(body.pages))) }),
      ...(body.isbn !== undefined && { isbn: String(body.isbn).trim() }),
      ...(body.sku !== undefined && { sku: String(body.sku).trim() }),
      ...(body.dimensions !== undefined && { dimensions: String(body.dimensions).trim() }),
      ...(body.coverImage !== undefined && { cover_image: String(body.coverImage).trim() }),
      ...(body.description !== undefined && { description: String(body.description).trim() }),
      ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
      ...(body.bestseller !== undefined && { bestseller: Boolean(body.bestseller) }),
      ...(body.newArrival !== undefined && { new_arrival: Boolean(body.newArrival) }),
      ...(body.dealOfTheDay !== undefined && { deal_of_the_day: Boolean(body.dealOfTheDay) }),
      ...(body.active !== undefined && { active: Boolean(body.active) }),
      price: nextPrice,
      mrp: nextMrp,
      original_price: nextMrp,
      discount: nextDiscount,
      stock_quantity: nextStock,
      updated_at: now,
    };

    const { data: savedRow, error } = await supabase
      .from("books")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    const updatedBook = mapBookRow(savedRow);

    const nextImageSet = new Set(
      [updatedBook.coverImage, ...(updatedBook.gallery || [])].filter(Boolean)
    );
    const oldImages = [existing.coverImage, ...(existing.gallery || [])].filter(Boolean);
    const removedImages = oldImages.filter((url) => !nextImageSet.has(url));
    if (removedImages.length > 0) {
      await deleteCloudinaryImagesByUrls(removedImages);
    }

    if (stockDelta !== 0) {
      const logType: InventoryLogType =
        body.stockLogType &&
        ["new_stock", "stock_adjustment", "damaged_removed"].includes(body.stockLogType)
          ? body.stockLogType
          : stockDelta > 0
          ? "new_stock"
          : "stock_adjustment";

      await supabase.from("inventory_logs").insert({
        id: `log_${crypto.randomBytes(8).toString("hex")}`,
        book_id: existing.id,
        book_title: updatedBook.title,
        type: logType,
        quantity_delta: stockDelta,
        reserved_delta: 0,
        stock_before: stockBefore,
        stock_after: nextStock,
        reserved_before: reservedBefore,
        reserved_after: reservedBefore,
        note: String(body.stockNote || "Admin stock update"),
        performed_by: admin.email,
        created_at: now,
      });
    }

    await logSupabaseAdminActivity({
      action: "UPDATE_BOOK",
      targetType: "book",
      targetId: id,
      summary: `Updated book "${updatedBook.title}"`,
      performedBy: admin.email,
    });

    return NextResponse.json({ book: updatedBook });
  } catch (error) {
    return handleAdminApiError(error, "Failed to update book.");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;
    const supabase = getSupabaseAdmin();

    const { data } = await supabase
      .from("books")
      .select("title, cover_image, gallery")
      .eq("id", id)
      .maybeSingle();
    if (!data) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    const { error: deleteError } = await supabase.from("books").delete().eq("id", id);
    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 400 });
    }

    await deleteCloudinaryImagesByUrls([
      data.cover_image,
      ...(Array.isArray(data.gallery) ? data.gallery : []),
    ]);

    await logSupabaseAdminActivity({
      action: "DELETE_BOOK",
      targetType: "book",
      targetId: id,
      summary: `Deleted book "${data.title}"`,
      performedBy: admin.email,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminApiError(error, "Failed to delete book.");
  }
}
