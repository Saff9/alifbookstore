import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapCategoryRow } from "@/lib/services/supabase-mappers";
import { CATEGORIES } from "@/lib/books";
import { CategoryDocument } from "@/lib/types";

export async function GET() {
  try {
    if (isSupabaseAdminConfigured()) {
      const supabase = getSupabaseAdmin();
      const { data } = await supabase
        .from("categories")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });
      return NextResponse.json(
        {
          items: (data || []).map(mapCategoryRow),
          source: "supabase",
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    const demoCategories: CategoryDocument[] = CATEGORIES.map((c, idx) => ({
      id: c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: c.name,
      subtitle: c.subtitle,
      icon: c.icon,
      active: true,
      sortOrder: idx + 1,
    }));

    return NextResponse.json({ items: demoCategories, source: "demo" });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}
