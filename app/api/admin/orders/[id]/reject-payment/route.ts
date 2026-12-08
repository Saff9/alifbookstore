import { NextRequest } from "next/server";
import { executeAdminOrderRpc } from "@/lib/server/admin-order-rpc";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return executeAdminOrderRpc(req, context, {
    rpcName: "reject_order_payment_atomic",
    fallbackMessage: "Failed to reject payment.",
    buildParams: (body) => ({
      p_reason:
        typeof body.reason === "string" && body.reason.trim()
          ? body.reason.trim()
          : "Payment rejected by administrator.",
    }),
  });
}
