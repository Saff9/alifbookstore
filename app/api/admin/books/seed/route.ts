import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logSupabaseAdminActivity, requireSupabaseAdmin } from "@/lib/supabase/auth-server";
import { bookDocToRow } from "@/lib/services/supabase-mappers";
import { handleAdminApiError } from "@/lib/server/api-response";
import { BOOKS, CATEGORIES } from "@/lib/books";
import { DEFAULT_STORE_SETTINGS, bookToBookDocument } from "@/lib/store-helpers";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireSupabaseAdmin(req);

    if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "true") {
      return NextResponse.json(
        {
          error:
            "Demo catalog seeding is disabled in production. Set ALLOW_DEMO_SEED=true temporarily if you intentionally want to import demo books.",
        },
        { status: 403 }
      );
    }

    const supabase = getSupabaseAdmin();
    const now = new Date().toISOString();
    let booksSeeded = 0;
    let categoriesSeeded = 0;

    const { data: existingCats } = await supabase.from("categories").select("id");
    const existingCatIds = new Set((existingCats || []).map((c) => c.id));
    const newCats = CATEGORIES.map((c, i) => ({
      id: c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: c.name,
      subtitle: c.subtitle,
      description: `${c.name} — ${c.subtitle}`,
      icon: c.icon,
      active: true,
      sort_order: i + 1,
      created_at: now,
      updated_at: now,
    })).filter((c) => !existingCatIds.has(c.id));

    if (newCats.length > 0) {
      await supabase.from("categories").insert(newCats);
      categoriesSeeded = newCats.length;
    }

    const { data: existingBooks } = await supabase.from("books").select("id");
    const existingBookIds = new Set((existingBooks || []).map((b) => b.id));
    const newBooks = BOOKS.filter((b) => !existingBookIds.has(b.id)).map((b) =>
      bookDocToRow(bookToBookDocument(b))
    );

    if (newBooks.length > 0) {
      await supabase.from("books").insert(newBooks);
      booksSeeded = newBooks.length;
    }

    const { data: existingSettings } = await supabase
      .from("settings")
      .select("id")
      .eq("id", "store")
      .maybeSingle();

    if (!existingSettings) {
      await supabase.from("settings").insert({
        id: "store",
        business_name: DEFAULT_STORE_SETTINGS.businessName,
        tagline: DEFAULT_STORE_SETTINGS.tagline,
        whatsapp_number: DEFAULT_STORE_SETTINGS.whatsappNumber,
        contact_email: DEFAULT_STORE_SETTINGS.contactEmail,
        contact_phone: DEFAULT_STORE_SETTINGS.contactPhone,
        address: DEFAULT_STORE_SETTINGS.address,
        upi_id: DEFAULT_STORE_SETTINGS.upiId,
        upi_payee_name: DEFAULT_STORE_SETTINGS.upiPayeeName,
        upi_qr_image_url: DEFAULT_STORE_SETTINGS.upiQrImageUrl,
        shipping_fee: DEFAULT_STORE_SETTINGS.shippingFee,
        free_shipping_threshold: DEFAULT_STORE_SETTINGS.freeShippingThreshold,
        low_stock_threshold: DEFAULT_STORE_SETTINGS.lowStockThreshold,
        shipping_policy: DEFAULT_STORE_SETTINGS.shippingPolicy,
        return_policy: DEFAULT_STORE_SETTINGS.returnPolicy,
        payment_instructions: DEFAULT_STORE_SETTINGS.paymentInstructions,
        updated_at: now,
        updated_by: admin.email,
      });
    }

    await logSupabaseAdminActivity({
      action: "SEED_CATALOG",
      targetType: "book",
      targetId: "bulk-seed",
      summary: `Seeded ${booksSeeded} books and ${categoriesSeeded} categories from demo catalog`,
      performedBy: admin.email,
    });

    return NextResponse.json({
      booksSeeded,
      categoriesSeeded,
      message: `Seeded ${booksSeeded} books and ${categoriesSeeded} categories.`,
    });
  } catch (error) {
    return handleAdminApiError(error, "Failed to seed demo catalog.");
  }
}
