import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { mapBookRow, mapOrderRow, mapSettingsRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();

    const [ordersRes, booksRes, settingsRes, trackingRes] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("books").select("*"),
      supabase.from("settings").select("*").eq("id", "store").maybeSingle(),
      supabase
        .from("tracking_numbers")
        .select("id", { count: "exact", head: true })
        .eq("status", "Available"),
    ]);

    const orders = (ordersRes.data || []).map(mapOrderRow);
    const books = (booksRes.data || []).map(mapBookRow);
    const settings = mapSettingsRow(settingsRes.data);
    const availableTrackingNumbers = trackingRes.count || 0;

    const lowStockThreshold = settings.lowStockThreshold ?? 5;
    const lowStockBooks = books.filter(
      (b) => b.active && b.stockQuantity - (b.reservedQuantity || 0) <= lowStockThreshold
    );

    const pendingPayments = orders.filter((o) => o.paymentStatus === "Pending").length;
    const confirmedOrders = orders.filter(
      (o) => o.paymentStatus === "Verified" && o.orderStatus !== "Cancelled"
    ).length;
    const awaitingDispatch = orders.filter(
      (o) =>
        o.paymentStatus === "Verified" &&
        (o.orderStatus === "Payment Verified" ||
          o.orderStatus === "Processing" ||
          o.orderStatus === "Tracking Number Assigned")
    ).length;

    return NextResponse.json({
      admin,
      kpis: {
        totalOrders: orders.length,
        pendingPayments,
        confirmedOrders,
        awaitingDispatch,
        totalBooks: books.length,
        activeBooks: books.filter((b) => b.active).length,
        lowStockBooksCount: lowStockBooks.length,
        availableTrackingNumbers,
      },
      recentOrders: orders.slice(0, 8),
      lowStockBooks: lowStockBooks.slice(0, 10),
    });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load admin overview.");
  }
}
