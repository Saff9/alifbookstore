import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logSupabaseAdminActivity, requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapCategoryRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";
import { CategoryDocument } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ items: (data || []).map(mapCategoryRow) });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load categories.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();
    const body = await req.json();

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const id =
      String(body.id || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-") ||
      name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const now = new Date().toISOString();
    const catDoc: CategoryDocument = {
      id,
      name,
      subtitle: String(body.subtitle || "").trim(),
      description: String(body.description || "").trim(),
      image: String(body.image || "").trim(),
      icon: body.icon || "BookOpen",
      active: body.active !== undefined ? Boolean(body.active) : true,
      sortOrder: Number(body.sortOrder || 10),
      createdAt: now,
      updatedAt: now,
    };

    const { error } = await supabase.from("categories").upsert({
      id: catDoc.id,
      name: catDoc.name,
      subtitle: catDoc.subtitle,
      description: catDoc.description,
      image: catDoc.image,
      icon: catDoc.icon,
      active: catDoc.active,
      sort_order: catDoc.sortOrder,
      created_at: now,
      updated_at: now,
    });
    if (error) throw error;

    await logSupabaseAdminActivity({
      action: "CREATE_CATEGORY",
      targetType: "category",
      targetId: id,
      summary: `Created category "${name}"`,
      performedBy: admin.email,
    });

    return NextResponse.json({ category: catDoc }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Failed to create category.");
  }
}
