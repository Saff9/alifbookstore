import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { expireStaleReservations } from "@/lib/supabase/expire-reservations";

export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = req.headers.get("authorization");

    if (cronSecret) {
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "CRON_SECRET is not configured." },
        { status: 500 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "Supabase admin is not configured.",
      });
    }

    const result = await expireStaleReservations("system:cron");
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Cron expire-reservations error:", error);
    return NextResponse.json(
      { error: "Failed to run reservation expiration cron." },
      { status: 500 }
    );
  }
}
