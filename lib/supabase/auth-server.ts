import { NextRequest } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "./admin";
import { AdminAuthError, AuthenticatedAdmin } from "@/lib/server/api-response";

export async function requireSupabaseAdmin(req: NextRequest): Promise<AuthenticatedAdmin> {
  if (!isSupabaseAdminConfigured()) {
    throw new AdminAuthError("Supabase Admin credentials are not configured on the server.", 503);
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    throw new AdminAuthError("Missing authorization token.", 401);
  }

  const supabase = getSupabaseAdmin();
  const { data: userData, error: authError } = await supabase.auth.getUser(token);

  if (authError || !userData?.user) {
    throw new AdminAuthError("Invalid or expired authentication token.", 401);
  }

  const user = userData.user;
  const { data: adminRow } = await supabase
    .from("admins")
    .select("*")
    .eq("uid", user.id)
    .maybeSingle();

  if (adminRow) {
    if (!adminRow.active) {
      throw new AdminAuthError("Admin account is deactivated.", 403);
    }
    return {
      uid: user.id,
      email: adminRow.email || user.email || "",
      name: adminRow.name || user.email || "Admin",
      role: (adminRow.role as "owner" | "admin") || "admin",
    };
  }

  const bootstrapList = (process.env.ADMIN_BOOTSTRAP_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const userEmail = (user.email || "").toLowerCase();
  if (userEmail && bootstrapList.includes(userEmail)) {
    const now = new Date().toISOString();
    const newAdmin = {
      uid: user.id,
      email: userEmail,
      name: (user.user_metadata?.name as string) || userEmail.split("@")[0],
      role: "owner",
      active: true,
      created_at: now,
      updated_at: now,
    };
    await supabase.from("admins").upsert(newAdmin);
    return {
      uid: newAdmin.uid,
      email: newAdmin.email,
      name: newAdmin.name,
      role: "owner",
    };
  }

  throw new AdminAuthError("User is not authorized as an administrator.", 403);
}

export async function logSupabaseAdminActivity(params: {
  action: string;
  targetType: "book" | "category" | "order" | "tracking" | "settings" | "admin";
  targetId: string;
  summary: string;
  performedBy: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const id = `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await supabase.from("admin_activity_logs").insert({
    id,
    action: params.action,
    target_type: params.targetType,
    target_id: params.targetId,
    summary: params.summary,
    performed_by: params.performedBy,
    created_at: new Date().toISOString(),
  });
}
