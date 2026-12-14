import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  requireSupabaseAdmin,
  logSupabaseAdminActivity,
} from "@/lib/supabase/auth-server";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const body = await req.json();

    const rawNumbers: unknown[] = Array.isArray(body.trackingNumbers)
      ? body.trackingNumbers
      : typeof body.csvText === "string"
        ? body.csvText.split(/[\r\n,;]+/)
        : [];

    const tokens = rawNumbers
      .map((item) => String(item).trim().toUpperCase())
      .filter(Boolean);
    const cleaned = Array.from(
      new Set(tokens.filter((item) => /^[A-Z0-9-]{8,25}$/.test(item)))
    );
    const invalidCount = tokens.filter((item) => !/^[A-Z0-9-]{8,25}$/.test(item)).length;

    if (cleaned.length === 0) {
      return NextResponse.json(
        {
          error:
            "No valid tracking numbers found. Each tracking number must be 8-25 alphanumeric characters.",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: existingRows, error: existingErr } = await supabase
      .from("tracking_numbers")
      .select("tracking_number")
      .in("tracking_number", cleaned);

    if (existingErr) {
      throw new Error(existingErr.message);
    }

    const existingSet = new Set(
      (existingRows ?? []).map((row) =>
        String(row.tracking_number ?? "").trim().toUpperCase()
      )
    );

    const toInsert = cleaned.filter((num) => !existingSet.has(num));
    const skippedDuplicates = cleaned.length - toInsert.length;

    if (toInsert.length > 0) {
      const now = new Date().toISOString();
      const { error: insertErr } = await supabase
        .from("tracking_numbers")
        .insert(
          toInsert.map((num) => ({
            tracking_number: num,
            status: "Available",
            assigned_order_id: null,
            assigned_order_number: null,
            assigned_at: null,
            uploaded_at: now,
            uploaded_by: admin.email,
          }))
        );

      if (insertErr) {
        throw new Error(insertErr.message);
      }

      await logSupabaseAdminActivity({
        action: "TRACKING_POOL_UPLOADED",
        targetType: "tracking",
        targetId: "pool",
        summary: `Uploaded ${toInsert.length} new India Post tracking numbers (${skippedDuplicates} duplicates skipped).`,
        performedBy: admin.email,
      });
    }

    return NextResponse.json({
      ok: true,
      added: toInsert.length,
      skippedDuplicates,
      invalidCount,
    });
  } catch (error) {
    return handleAdminApiError(error, "Failed to upload tracking numbers.");
  }
}
