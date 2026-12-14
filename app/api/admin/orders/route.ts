import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapOrderRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const { searchParams } = new URL(req.url);
    const orderStatus = searchParams.get("orderStatus")?.trim();
    const paymentStatus = searchParams.get("paymentStatus")?.trim();
    const q = searchParams.get("q")?.trim().toLowerCase();

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (orderStatus && orderStatus !== "All") {
      query = query.eq("order_status", orderStatus);
    }
    if (paymentStatus && paymentStatus !== "All") {
      query = query.eq("payment_status", paymentStatus);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    let orders = (data ?? []).map(mapOrderRow);

    if (q) {
      orders = orders.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(q) ||
          order.customer.name.toLowerCase().includes(q) ||
          order.customer.phone.toLowerCase().includes(q) ||
          (order.trackingNumber ?? "").toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ items: orders });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load orders.");
  }
}
