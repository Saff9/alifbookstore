"use client";

import React, { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Truck,
  MessageCircle,
  Ban,
  PackageCheck,
} from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { OrderDocument, TrackingNumberDocument } from "@/lib/types";
import { formatINR } from "@/lib/books";
import {
  buildCustomerPaymentRequestMessage,
  buildTrackingWhatsAppMessage,
  normalizeWhatsAppPhone,
} from "@/lib/store-helpers";

function OrderDetailContent({ id }: { id: string }) {
  const { adminFetch, user } = useAdminAuth();
  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [availableTracking, setAvailableTracking] = useState<TrackingNumberDocument[]>([]);
  const [selectedTracking, setSelectedTracking] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [oRes, tRes] = await Promise.all([
        adminFetch<{ order: OrderDocument }>(`/api/admin/orders/${id}`),
        adminFetch<{ items: TrackingNumberDocument[] }>("/api/admin/tracking?status=Available"),
      ]);
      setOrder(oRes.order);
      const trackingItems = tRes.items ?? [];
      setAvailableTracking(trackingItems);
      if (trackingItems.length > 0) {
        setSelectedTracking((prev) => prev || trackingItems[0].trackingNumber);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load order.");
    } finally {
      setLoading(false);
    }
  }, [adminFetch, id, user]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (url: string, body?: object, confirmMsg?: string) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setActing(true);
    setError(null);
    try {
      await adminFetch(url, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActing(false);
    }
  };

  const updateManualStatus = async (orderStatus: "Processing" | "Delivered") => {
    setActing(true);
    setError(null);
    try {
      await adminFetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ orderStatus }),
      });
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setActing(false);
    }
  };

  if (loading) return <div className="text-sm text-zinc-500 py-8">Loading order details...</div>;
  if (!order) return <div className="text-sm text-rose-700 py-8">{error || "Order not found."}</div>;

  const customerWaPhone = normalizeWhatsAppPhone(order.customer.phone);
  const paymentWaUrl = `https://wa.me/${customerWaPhone}?text=${encodeURIComponent(
    buildCustomerPaymentRequestMessage({
      customerName: order.customer.name,
      orderNumber: order.orderNumber,
      grandTotal: order.grandTotal,
    })
  )}`;

  const trackingWaUrl = order.trackingNumber
    ? `https://wa.me/${customerWaPhone}?text=${encodeURIComponent(
        buildTrackingWhatsAppMessage({
          customerName: order.customer.name,
          orderNumber: order.orderNumber,
          trackingNumber: order.trackingNumber,
        })
      )}`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Orders</span>
          </Link>
          <span className="text-zinc-300">·</span>
          <h1 className="text-xl font-bold text-zinc-900">{order.orderNumber}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-100 text-zinc-800">
            Order: {order.orderStatus}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              order.paymentStatus === "Verified"
                ? "bg-emerald-100 text-emerald-800"
                : order.paymentStatus === "Pending"
                ? "bg-amber-100 text-amber-800"
                : "bg-rose-100 text-rose-800"
            }`}
          >
            Payment: {order.paymentStatus}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Items & Customer */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-zinc-900">Customer &amp; Shipping Address</h2>
            <div className="text-xs text-zinc-700 space-y-1">
              <p className="font-bold text-zinc-900 text-sm">{order.customer.name}</p>
              <p>Phone: {order.customer.phone}</p>
              {order.customer.email && <p>Email: {order.customer.email}</p>}
              <p className="pt-1">
                {order.customer.address}, {order.customer.city}, {order.customer.state} —{" "}
                {order.customer.pincode}
              </p>
            </div>
          </section>

          <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-zinc-900">Ordered Items (Price Snapshot)</h2>
            <div className="divide-y divide-zinc-100">
              {order.items.map((item) => (
                <div key={item.bookId} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-zinc-900">{item.title}</p>
                    <p className="text-zinc-500">
                      {formatINR(item.unitPrice)} × {item.qty}
                      {item.isbn ? ` · ISBN ${item.isbn}` : ""}
                    </p>
                  </div>
                  <span className="font-bold text-zinc-900 tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-zinc-200 space-y-1 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({order.couponCode})</span>
                  <span>-{formatINR(order.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>{order.shippingFee === 0 ? "FREE" : formatINR(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-zinc-900 pt-1">
                <span>Total Payable</span>
                <span>{formatINR(order.grandTotal)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Payment, Tracking & WhatsApp Actions */}
        <div className="space-y-5">
          {/* Manual UPI Verification */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-zinc-900">1. Manual UPI Verification</h2>
            {order.paymentStatus === "Pending" ? (
              <>
                <p className="text-xs text-zinc-600">
                  Confirm only after checking the actual transaction in your bank/UPI app.
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() =>
                      runAction(
                        `/api/admin/orders/${order.id}/verify-payment`,
                        undefined,
                        "Confirm that you have verified this UPI payment in your bank/UPI app? This will deduct physical stock."
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Payment</span>
                  </button>
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() =>
                      runAction(
                        `/api/admin/orders/${order.id}/reject-payment`,
                        { reason: "Payment not received" },
                        "Reject payment and release reserved stock?"
                      )
                    }
                    className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Payment</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-zinc-600">
                Payment is <strong>{order.paymentStatus}</strong>
                {order.verifiedBy ? ` by ${order.verifiedBy}` : ""}.
              </p>
            )}

            <a
              href={paymentWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              <span>WhatsApp Customer (Payment)</span>
            </a>
          </section>

          {/* India Post Tracking Assignment & Dispatch */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-zinc-900">2. India Post Consignment</h2>

            {order.paymentStatus === "Verified" &&
              order.orderStatus === "Payment Verified" && (
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => updateManualStatus("Processing")}
                  className="w-full py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold cursor-pointer"
                >
                  Mark as Processing / Packing
                </button>
              )}

            {!order.trackingNumber ? (
              order.paymentStatus === "Verified" && order.orderStatus !== "Cancelled" ? (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-700 block">
                    India Post Tracking Number
                  </label>
                  {availableTracking.length > 0 ? (
                    <>
                      <select
                        value={selectedTracking}
                        onChange={(e) => setSelectedTracking(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs bg-white font-mono"
                      >
                        {availableTracking.map((t) => (
                          <option key={t.id} value={t.trackingNumber}>
                            {t.trackingNumber}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={acting || !selectedTracking}
                        onClick={() =>
                          runAction(`/api/admin/orders/${order.id}/assign-tracking`, {
                            trackingNumber: selectedTracking,
                          })
                        }
                        className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Assign Tracking Number</span>
                      </button>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Enter tracking # (optional)"
                        value={selectedTracking}
                        onChange={(e) => setSelectedTracking(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs bg-white font-mono uppercase"
                      />
                      <button
                        type="button"
                        disabled={acting}
                        onClick={async () => {
                          setActing(true);
                          setError(null);
                          try {
                            await adminFetch(`/api/admin/orders/${order.id}`, {
                              method: "PATCH",
                              body: JSON.stringify({
                                trackingNumber: selectedTracking.trim() || undefined,
                                orderStatus: "Dispatched",
                              }),
                            });
                            await load();
                          } catch (err: unknown) {
                            setError(err instanceof Error ? err.message : "Failed to dispatch order.");
                          } finally {
                            setActing(false);
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Save Tracking &amp; Mark Dispatched</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">
                  Verify payment first before assigning a tracking number.
                </p>
              )
            ) : (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                  <p className="text-[11px] text-zinc-500">Assigned Consignment #</p>
                  <p className="text-sm font-black font-mono text-zinc-900">
                    {order.trackingNumber}
                  </p>
                </div>

                {order.orderStatus === "Tracking Number Assigned" && (
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() =>
                      runAction(
                        `/api/admin/orders/${order.id}/dispatch`,
                        undefined,
                        "Confirm parcel has been physically handed over to India Post?"
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4" />
                    <span>Mark as Dispatched</span>
                  </button>
                )}

                {order.orderStatus === "Dispatched" && (
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => updateManualStatus("Delivered")}
                    className="w-full py-2.5 rounded-xl border border-emerald-700 text-emerald-800 hover:bg-emerald-50 text-xs font-bold cursor-pointer"
                  >
                    Mark as Delivered
                  </button>
                )}

                {trackingWaUrl && (
                  <a
                    href={trackingWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Tracking on WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </section>

          {/* Cancel Order */}
          {order.orderStatus !== "Cancelled" && order.orderStatus !== "Delivered" && (
            <button
              type="button"
              disabled={acting}
              onClick={() =>
                runAction(
                  `/api/admin/orders/${order.id}/cancel`,
                  { reason: "Cancelled by admin" },
                  "Cancel this order and adjust inventory?"
                )
              }
              className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Ban className="w-4 h-4" />
              <span>Cancel Order</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <AdminAuthProvider>
      <AdminShell>
        <OrderDetailContent id={id} />
      </AdminShell>
    </AdminAuthProvider>
  );
}
