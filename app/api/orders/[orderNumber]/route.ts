import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapOrderRow } from "@/lib/services/supabase-mappers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
    }

    const { orderNumber } = await context.params;
    const token = new URL(req.url).searchParams.get("token")?.trim();

    if (!token) {
      return NextResponse.json({ error: "Access token required." }, { status: 401 });
    }

    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (!data) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const order = mapOrderRow(data);
    if (order.accessToken !== token) {
      return NextResponse.json({ error: "Unauthorized order access." }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET /api/orders/[orderNumber] error:", error);
    return NextResponse.json({ error: "Failed to load order." }, { status: 500 });
  }
}
