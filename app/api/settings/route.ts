import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapSettingsRow } from "@/lib/services/supabase-mappers";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";

export async function GET() {
  try {
    if (isSupabaseAdminConfigured()) {
      const supabase = getSupabaseAdmin();
      const { data } = await supabase
        .from("settings")
        .select("*")
        .eq("id", "store")
        .maybeSingle();
      return NextResponse.json(
        {
          settings: mapSettingsRow(data),
          source: "supabase",
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS, source: "demo" });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS, source: "demo" });
  }
}
