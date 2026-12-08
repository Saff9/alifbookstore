import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapBookRow } from "@/lib/services/supabase-mappers";
import { BOOKS } from "@/lib/books";
import { bookToBookDocument } from "@/lib/store-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (isSupabaseAdminConfigured()) {
      const supabase = getSupabaseAdmin();
      const { data } = await supabase
        .from("books")
        .select("*")
        .eq("id", id)
        .eq("active", true)
        .maybeSingle();

      if (!data) {
        return NextResponse.json({ error: "Book not found." }, { status: 404 });
      }
      return NextResponse.json({ book: mapBookRow(data), source: "supabase" });
    }

    const demo = BOOKS.find((b) => b.id === id);
    if (!demo) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    return NextResponse.json({ book: bookToBookDocument(demo), source: "demo" });
  } catch (error) {
    console.error("GET /api/books/[id] error:", error);
    return NextResponse.json({ error: "Failed to load book." }, { status: 500 });
  }
}
