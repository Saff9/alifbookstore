import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapTrackingRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim();

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("tracking_numbers")
      .select("*")
      .order("uploaded_at", { ascending: false });

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const trackingNumbers = (data ?? []).map(mapTrackingRow);

    return NextResponse.json({ items: trackingNumbers });
  } catch (error) {
    return handleAdminApiError(error, "Failed to fetch tracking numbers.");
  }
}
