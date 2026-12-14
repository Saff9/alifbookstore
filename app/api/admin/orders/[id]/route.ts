import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  requireSupabaseAdmin,
  logSupabaseAdminActivity,
} from "@/lib/supabase/auth-server";
import { mapOrderRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSupabaseAdmin(req);
    const { id } = await context.params;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    if (!data) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: mapOrderRow(data) });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load order.");
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;
    const body = await req.json();

    const now = new Date().toISOString();
    const updates: Record<string, unknown> = { updated_at: now };

    if (typeof body.notes === "string") {
      updates.notes = body.notes.trim();
    }
    if (typeof body.trackingNumber === "string" && body.trackingNumber.trim()) {
      updates.tracking_number = body.trackingNumber.trim().toUpperCase();
      updates.tracking_assigned_at = now;
      updates.order_status = "Dispatched";
      updates.dispatched_at = now;
    }
    if (
      body.orderStatus === "Processing" ||
      body.orderStatus === "Dispatched" ||
      body.orderStatus === "Delivered"
    ) {
      updates.order_status = body.orderStatus;
      if (body.orderStatus === "Dispatched") {
        updates.dispatched_at = now;
      }
      if (body.orderStatus === "Delivered") {
        updates.delivered_at = now;
      }
    }

    if (Object.keys(updates).length === 1) {
      return NextResponse.json(
        { error: "No supported fields provided." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("orders")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    if (!data) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    await logSupabaseAdminActivity({
      action: "ORDER_UPDATED",
      targetType: "order",
      targetId: id,
      summary: `Updated order ${data.order_number || id}.`,
      performedBy: admin.email,
    });

    return NextResponse.json({ order: mapOrderRow(data) });
  } catch (error) {
    return handleAdminApiError(error, "Failed to update order.");
  }
}
