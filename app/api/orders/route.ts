import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapOrderRow, mapSettingsRow } from "@/lib/services/supabase-mappers";
import { generateOrderNumber } from "@/lib/store-helpers";

interface CreateOrderPayload {
  clientRequestId?: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{ bookId: string; qty: number }>;
  couponCode?: string | null;
}

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured on the server. Please configure environment variables to enable live checkout.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as CreateOrderPayload;
    const customer = body?.customer;

    if (
      !customer ||
      !customer.name?.trim() ||
      !customer.phone?.trim() ||
      !customer.address?.trim() ||
      !customer.city?.trim() ||
      !customer.state?.trim() ||
      !customer.pincode?.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide complete customer name, phone, and shipping address." },
        { status: 400 }
      );
    }

    const cleanPhone = customer.phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const requestedMap = new Map<string, number>();
    for (const item of body.items) {
      const qty = Math.floor(Number(item.qty));
      if (!item.bookId || !Number.isFinite(qty) || qty <= 0 || qty > 50) {
        return NextResponse.json({ error: "Invalid book quantity in cart." }, { status: 400 });
      }
      requestedMap.set(item.bookId, (requestedMap.get(item.bookId) || 0) + qty);
    }

    const clientRequestId = body.clientRequestId?.trim() || "";
    const normalizedItems = Array.from(requestedMap.entries()).map(([bookId, qty]) => ({
      bookId,
      qty,
    }));
    const cleanCustomer = {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email?.trim() || "",
      address: customer.address.trim(),
      city: customer.city.trim(),
      state: customer.state.trim(),
      pincode: customer.pincode.trim(),
    };

    const supabase = getSupabaseAdmin();
    const { data: settingsData } = await supabase
      .from("settings")
      .select("*")
      .eq("id", "store")
      .maybeSingle();
    const settings = mapSettingsRow(settingsData);

    const orderId = `ord_${crypto.randomBytes(10).toString("hex")}`;
    const orderNumber = generateOrderNumber();
    const accessToken = crypto.randomBytes(16).toString("hex");

    const { data: rpcData, error: rpcError } = await supabase.rpc("create_order_atomic", {
      p_order_id: orderId,
      p_order_number: orderNumber,
      p_client_request_id: clientRequestId,
      p_access_token: accessToken,
      p_customer: cleanCustomer,
      p_items: normalizedItems,
      p_coupon_code: body.couponCode || null,
      p_shipping_fee_default: settings.shippingFee,
      p_free_shipping_threshold: settings.freeShippingThreshold,
    });

    if (rpcError) {
      throw new Error(rpcError.message);
    }

    const mappedOrder = mapOrderRow(rpcData.order);
    return NextResponse.json(
      { order: mappedOrder, duplicate: Boolean(rpcData.duplicate) },
      { status: rpcData.duplicate ? 200 : 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create order.";
    if (msg.includes("BOOK_NOT_FOUND:")) {
      return NextResponse.json(
        { error: "One or more books in your cart could not be found." },
        { status: 404 }
      );
    }
    if (msg.includes("BOOK_INACTIVE:")) {
      const title = msg.split("BOOK_INACTIVE:")[1];
      return NextResponse.json({ error: `"${title}" is currently unavailable.` }, { status: 400 });
    }
    if (msg.includes("INSUFFICIENT_STOCK:")) {
      const parts = msg.split("INSUFFICIENT_STOCK:")[1].split(":");
      const title = parts[0];
      const available = Number(parts[1] || 0);
      return NextResponse.json(
        {
          error:
            available > 0
              ? `Only ${available} copy(s) of "${title}" left in stock.`
              : `"${title}" is currently out of stock.`,
        },
        { status: 409 }
      );
    }

    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
