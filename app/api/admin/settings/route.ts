import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  requireSupabaseAdmin,
  logSupabaseAdminActivity,
} from "@/lib/supabase/auth-server";
import { mapSettingsRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";
import { deleteCloudinaryImagesByUrls } from "@/lib/cloudinary/server";

export async function GET(req: NextRequest) {
  try {
    await requireSupabaseAdmin(req);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("id", "store")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    const settings = data ? mapSettingsRow(data) : DEFAULT_STORE_SETTINGS;
    return NextResponse.json({ settings });
  } catch (error) {
    return handleAdminApiError(error, "Failed to load store settings.");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);
    const body = await req.json();

    const payload = {
      id: "store",
      business_name: String(
        body.businessName ?? DEFAULT_STORE_SETTINGS.businessName
      ).trim(),
      tagline: String(body.tagline ?? DEFAULT_STORE_SETTINGS.tagline).trim(),
      whatsapp_number: String(
        body.whatsappNumber ?? DEFAULT_STORE_SETTINGS.whatsappNumber
      ).trim(),
      contact_email: String(
        body.contactEmail ?? DEFAULT_STORE_SETTINGS.contactEmail
      ).trim(),
      contact_phone: String(
        body.contactPhone ?? DEFAULT_STORE_SETTINGS.contactPhone
      ).trim(),
      address: String(body.address ?? DEFAULT_STORE_SETTINGS.address).trim(),
      upi_id: String(body.upiId ?? DEFAULT_STORE_SETTINGS.upiId).trim(),
      upi_payee_name: String(
        body.upiPayeeName ?? DEFAULT_STORE_SETTINGS.upiPayeeName
      ).trim(),
      upi_qr_image_url: String(
        body.upiQrImageUrl ?? DEFAULT_STORE_SETTINGS.upiQrImageUrl
      ).trim(),
      shipping_fee: Math.max(
        0,
        Number(body.shippingFee ?? DEFAULT_STORE_SETTINGS.shippingFee)
      ),
      free_shipping_threshold: Math.max(
        0,
        Number(
          body.freeShippingThreshold ??
            DEFAULT_STORE_SETTINGS.freeShippingThreshold
        )
      ),
      low_stock_threshold: Math.max(
        1,
        Number(
          body.lowStockThreshold ?? DEFAULT_STORE_SETTINGS.lowStockThreshold
        )
      ),
      shipping_policy: String(
        body.shippingPolicy ?? DEFAULT_STORE_SETTINGS.shippingPolicy
      ).trim(),
      return_policy: String(
        body.returnPolicy ?? DEFAULT_STORE_SETTINGS.returnPolicy
      ).trim(),
      payment_instructions: String(
        body.paymentInstructions ?? DEFAULT_STORE_SETTINGS.paymentInstructions
      ).trim(),
      updated_at: new Date().toISOString(),
      updated_by: admin.email,
    };

    const supabase = getSupabaseAdmin();
    const { data: existingSettings } = await supabase
      .from("settings")
      .select("upi_qr_image_url")
      .eq("id", "store")
      .maybeSingle();

    const { data, error } = await supabase
      .from("settings")
      .upsert(payload, { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (
      existingSettings?.upi_qr_image_url &&
      existingSettings.upi_qr_image_url !== payload.upi_qr_image_url
    ) {
      await deleteCloudinaryImagesByUrls([existingSettings.upi_qr_image_url]);
    }

    await logSupabaseAdminActivity({
      action: "SETTINGS_UPDATED",
      targetType: "settings",
      targetId: "store",
      summary: `Updated store configuration (${payload.business_name}).`,
      performedBy: admin.email,
    });

    return NextResponse.json({ settings: mapSettingsRow(data) });
  } catch (error) {
    return handleAdminApiError(error, "Failed to update store settings.");
  }
}
