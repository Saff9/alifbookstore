import { NextRequest } from "next/server";
import { executeAdminOrderRpc } from "@/lib/server/admin-order-rpc";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return executeAdminOrderRpc(req, context, {
    rpcName: "verify_order_payment_atomic",
    fallbackMessage: "Failed to verify payment.",
  });
}
