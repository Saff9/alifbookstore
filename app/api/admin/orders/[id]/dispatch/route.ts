import { NextRequest } from "next/server";
import { executeAdminOrderRpc } from "@/lib/server/admin-order-rpc";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return executeAdminOrderRpc(req, context, {
    rpcName: "dispatch_order_atomic",
    fallbackMessage: "Failed to dispatch order.",
  });
}
