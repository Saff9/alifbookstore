import { NextRequest } from "next/server";
import { executeAdminOrderRpc } from "@/lib/server/admin-order-rpc";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return executeAdminOrderRpc(req, context, {
    rpcName: "cancel_order_atomic",
    fallbackMessage: "Failed to cancel order.",
    buildParams: (body) => ({
      p_reason:
        typeof body.reason === "string" && body.reason.trim()
          ? body.reason.trim()
          : "Order cancelled by administrator.",
    }),
  });
}
