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

    const notes = typeof body.notes === "string" ? body.notes.trim() : undefined;
    if (notes === undefined) {
      return NextResponse.json(
        { error: "No supported fields provided." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("orders")
      .update({
        notes,
        updated_at: new Date().toISOString(),
      })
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
      action: "ORDER_NOTE_UPDATED",
      targetType: "order",
      targetId: id,
      summary: `Updated notes on order ${data.order_number || id}.`,
      performedBy: admin.email,
    });

    return NextResponse.json({ order: mapOrderRow(data) });
  } catch (error) {
    return handleAdminApiError(error, "Failed to update order.");
  }
}
