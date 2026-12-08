import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  requireSupabaseAdmin,
  logSupabaseAdminActivity,
} from "@/lib/supabase/auth-server";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;

    const supabase = getSupabaseAdmin();
    const { data: existing, error: readErr } = await supabase
      .from("tracking_numbers")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (readErr) {
      throw new Error(readErr.message);
    }
    if (!existing) {
      return NextResponse.json(
        { error: "Tracking record not found." },
        { status: 404 }
      );
    }
    if (existing.status !== "Available") {
      return NextResponse.json(
        { error: "Only Available tracking numbers can be voided." },
        { status: 400 }
      );
    }

    const { error: updateErr } = await supabase
      .from("tracking_numbers")
      .update({ status: "Void" })
      .eq("id", id);

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    await logSupabaseAdminActivity({
      action: "TRACKING_VOIDED",
      targetType: "tracking",
      targetId: id,
      summary: `Voided tracking number ${existing.tracking_number}.`,
      performedBy: admin.email,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminApiError(error, "Failed to void tracking number.");
  }
}
