import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { handleAdminApiError } from "@/lib/server/api-response";

interface AdminOrderRpcOptions {
  rpcName: string;
  fallbackMessage: string;
  buildParams?: (
    body: Record<string, unknown>
  ) => Record<string, unknown>;
}

/**
 * Shared handler for atomic admin order state-transition RPCs.
 */
export async function executeAdminOrderRpc(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
  options: AdminOrderRpcOptions
) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const { id } = await context.params;
    const body = options.buildParams
      ? ((await req.json().catch(() => ({}))) as Record<string, unknown>)
      : {};
    const extraParams = options.buildParams ? options.buildParams(body) : {};

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc(options.rpcName, {
      p_order_id: id,
      p_admin_email: admin.email,
      ...extraParams,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || options.fallbackMessage },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, result: data });
  } catch (error) {
    return handleAdminApiError(error, options.fallbackMessage);
  }
}
