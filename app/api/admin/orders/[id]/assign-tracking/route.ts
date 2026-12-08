import { NextRequest } from "next/server";
import { executeAdminOrderRpc } from "@/lib/server/admin-order-rpc";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return executeAdminOrderRpc(req, context, {
    rpcName: "assign_tracking_atomic",
    fallbackMessage: "Failed to assign tracking number.",
    buildParams: (body) => ({
      p_tracking_number:
        typeof body.trackingNumber === "string"
          ? body.trackingNumber.trim().toUpperCase()
          : null,
    }),
  });
}
