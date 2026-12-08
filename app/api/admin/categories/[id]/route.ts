import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logSupabaseAdminActivity, requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {
      ...(body.name !== undefined && { name: String(body.name).trim() }),
      ...(body.subtitle !== undefined && { subtitle: String(body.subtitle).trim() }),
      ...(body.description !== undefined && { description: String(body.description).trim() }),
      ...(body.image !== undefined && { image: String(body.image).trim() }),
      ...(body.active !== undefined && { active: Boolean(body.active) }),
      ...(body.sortOrder !== undefined && { sort_order: Number(body.sortOrder) }),
      updated_at: new Date().toISOString(),
    };

    await supabase.from("categories").update(updates).eq("id", id);

    await logSupabaseAdminActivity({
      action: "UPDATE_CATEGORY",
      targetType: "category",
      targetId: id,
      summary: `Updated category "${id}"`,
      performedBy: admin.email,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminApiError(error, "Failed to update category.");
  }
}
