"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  QrCode,
  Clock,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react";
import { OrderDocument, StoreSettingsDocument } from "@/lib/types";
import { formatINR } from "@/lib/books";
import {
  DEFAULT_STORE_SETTINGS,
  buildPaymentWhatsAppMessage,
} from "@/lib/store-helpers";

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = use(params);
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [settings, setSettings] = useState<StoreSettingsDocument>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/settings").then((r) => r.json()),
      token
        ? fetch(
            `/api/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`
          ).then(async (r) => {
            const d = await r.json();
            if (!r.ok) throw new Error(d.error || "Unable to load order.");
            return d;
          })
        : Promise.reject(new Error("Missing order access token.")),
    ])
      .then(([sData, oData]) => {
        if (sData?.settings) setSettings(sData.settings);
        if (oData?.order) setOrder(oData.order);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load order confirmation.");
      })
      .finally(() => setLoading(false));
  }, [orderNumber, token]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-zinc-500">
        Loading your order confirmation...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-zinc-900">Order Confirmation Unavailable</h1>
        <p className="text-xs text-zinc-600">{error || "Order not found."}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </Link>
      </div>
    );
  }

  const waMessage = buildPaymentWhatsAppMessage({
    orderNumber: order.orderNumber,
    grandTotal: order.grandTotal,
    customerName: order.customer.name,
    businessName: settings.businessName,
  });
  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

  const copyOrderNumber = () => {
    navigator.clipboard?.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-700">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900">
            Order Placed — Complete UPI Payment
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-zinc-600">
          Your books have been temporarily reserved. Please pay the exact amount below via UPI and
          send the payment screenshot to our WhatsApp number for manual verification.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="px-3.5 py-2 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                Order Number
              </p>
              <p className="text-sm font-black font-mono text-zinc-900">{order.orderNumber}</p>
            </div>
            <button
              type="button"
              onClick={copyOrderNumber}
              aria-label="Copy order number"
              className="p-1.5 rounded-lg hover:bg-zinc-200 text-zinc-700 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white">
            <p className="text-[10px] uppercase tracking-wider text-zinc-300 font-semibold">
              Exact Amount Payable
            </p>
            <p className="text-base font-black tabular-nums">{formatINR(order.grandTotal)}</p>
          </div>

          <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-1.5 text-xs font-semibold">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Payment Status: {order.paymentStatus}</span>
          </div>
        </div>
      </div>

      {/* UPI QR & WhatsApp Step */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
            <QrCode className="w-4 h-4" />
            <span>Scan Business UPI QR Code</span>
          </div>

          {settings.upiQrImageUrl ? (
            <div className="relative w-52 h-52 rounded-2xl overflow-hidden border border-zinc-200 bg-white">
              <Image
                src={settings.upiQrImageUrl}
                alt="Business UPI QR Code"
                fill
                className="object-contain p-2"
              />
            </div>
          ) : (
            <div className="w-52 h-52 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center p-4 space-y-2">
              <QrCode className="w-10 h-10 text-zinc-400" />
              <p className="text-xs text-zinc-500">
                Pay using UPI ID below or request QR on WhatsApp
              </p>
            </div>
          )}

          <div className="text-xs space-y-1">
            <p className="font-bold text-zinc-900">{settings.upiPayeeName}</p>
            <p className="font-mono text-zinc-700 bg-zinc-100 px-3 py-1 rounded-lg">
              {settings.upiId}
            </p>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-900">Next Steps</h2>
            <ol className="list-decimal list-inside space-y-2 text-xs text-zinc-600 leading-relaxed">
              <li>
                Open any UPI app (GPay, PhonePe, Paytm, BHIM) and pay{" "}
                <strong className="text-zinc-900">{formatINR(order.grandTotal)}</strong>.
              </li>
              <li>Take a screenshot of the successful transaction.</li>
              <li>
                Click the button below to send your screenshot and order number{" "}
                <strong className="text-zinc-900">{order.orderNumber}</strong> to our WhatsApp.
              </li>
              <li>
                Our team will verify the transaction in our bank statement and dispatch your
                books via India Post.
              </li>
            </ol>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <Image
              src="/icons/whatsapp.png"
              alt="WhatsApp"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
            <span>Send Screenshot on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-zinc-900">Order Summary</h2>
        <div className="divide-y divide-zinc-100 text-xs">
          {order.items.map((item) => (
            <div key={item.bookId} className="py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-zinc-900">{item.title}</p>
                <p className="text-zinc-500">
                  {formatINR(item.unitPrice)} × {item.qty}
                </p>
              </div>
              <span className="font-bold text-zinc-900 tabular-nums">
                {formatINR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-zinc-200 text-xs text-zinc-600 space-y-1">
          <div className="flex justify-between">
            <span>Delivering to</span>
            <span className="font-semibold text-zinc-900 text-right">
              {order.customer.name}, {order.customer.city} ({order.customer.pincode})
            </span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{order.shippingFee === 0 ? "FREE" : formatINR(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-zinc-900 pt-1">
            <span>Total</span>
            <span>{formatINR(order.grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/catalogue"
          className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 underline"
        >
          Continue Browsing Books
        </Link>
      </div>
    </div>
  );
}
