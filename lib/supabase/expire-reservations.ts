import { getSupabaseAdmin } from "./admin";

export async function expireStaleReservations(performedBy: string): Promise<{
  expiredCount: number;
  expiredOrderNumbers: string[];
}> {
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();
  const expiredOrderNumbers: string[] = [];

  const { data: staleRows } = await supabase
    .from("orders")
    .select("id, order_number, reservation_expires_at")
    .eq("payment_status", "Pending")
    .eq("order_status", "Pending Payment")
    .lt("reservation_expires_at", now)
    .limit(100);

  for (const row of staleRows || []) {
    const { data, error } = await supabase.rpc("cancel_order_atomic", {
      p_order_id: row.id,
      p_reason: "Reservation expired (unpaid after 24 hours)",
      p_admin_email: performedBy,
    });
    if (!error && data && !data.alreadyCancelled) {
      expiredOrderNumbers.push(row.order_number);
    }
  }

  return {
    expiredCount: expiredOrderNumbers.length,
    expiredOrderNumbers,
  };
}
