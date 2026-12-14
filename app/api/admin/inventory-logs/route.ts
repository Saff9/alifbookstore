import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapInventoryLogRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const { searchParams } = new URL(req.url);
    const limitParam = Math.min(200, Math.max(10, Number(searchParams.get("limit")) || 100));

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("inventory_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limitParam);

    if (error) {
      throw new Error(error.message);
    }

    const items = (data ?? []).map(mapInventoryLogRow);
    return NextResponse.json({ items });
  } catch (error) {
    return handleAdminApiError(error, "Failed to fetch inventory logs.");
  }
}
