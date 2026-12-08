import { NextRequest, NextResponse } from "next/server";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { expireStaleReservations } from "@/lib/supabase/expire-reservations";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const result = await expireStaleReservations(admin.email);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return handleAdminApiError(error, "Failed to expire stale reservations.");
  }
}
