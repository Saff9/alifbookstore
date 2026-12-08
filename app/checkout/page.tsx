"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Truck,
  Smartphone,
  MessageCircle,
  QrCode,
  Minus,
  Plus,
} from "lucide-react";
import {
  BOOKS,
  DELIVERY_LABEL,
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from "@/lib/books";
import { useStore } from "@/components/StoreProvider";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const directId = searchParams.get("direct") || undefined;
  const initialDirectQty = Math.max(1, parseInt(searchParams.get("qty") || "1", 10) || 1);

  const { hydrated, cartSummary, couponCode, clearCart, findBook } = useStore();
  const [directQty, setDirectQty] = useState<number>(initialDirectQty);

  const [openStep, setOpenStep] = useState<1 | 2 | 3>(1);
  const [completedSteps, setCompletedSteps] = useState<{ 1: boolean; 2: boolean }>({
    1: false,
    2: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [clientRequestId] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    pincode: "",
    address: "",
  });

  const isDirectBuy = Boolean(directId);
  const directBook = useMemo(() => (directId ? findBook(directId) || null : null), [directId, findBook]);

  // Separate Buy Now (directId) from Cart Checkout so quantities never mix or multiply
  const activeItems = useMemo(() => {
    if (isDirectBuy) {
      return directBook ? [{ book: directBook, qty: directQty }] : [];
    }
    return cartSummary.items;
  }, [isDirectBuy, directBook, directQty, cartSummary.items]);

  const totals = useMemo(() => {
    if (!isDirectBuy && cartSummary.items.length > 0) {
      return {
        mrpTotal: cartSummary.mrpTotal,
        subtotal: cartSummary.subtotal,
        mrpSavings: cartSummary.mrpSavings,
        couponDiscount: cartSummary.couponDiscount,
        shippingFee: cartSummary.shippingFee,
        grandTotal: cartSummary.totalBeforeCod,
      };
    }
    const mrpTotal = activeItems.reduce((s, i) => s + i.book.mrp * i.qty, 0);
    const subtotal = activeItems.reduce((s, i) => s + i.book.price * i.qty, 0);
    const mrpSavings = Math.max(0, mrpTotal - subtotal);
    const shippingFee = subtotal === 0 || subtotal >= 500 ? 0 : 49;
    return {
      mrpTotal,
      subtotal,
      mrpSavings,
      couponDiscount: 0,
      shippingFee,
      grandTotal: subtotal + shippingFee,
    };
  }, [isDirectBuy, cartSummary, activeItems]);

  const whatsappCheckoutUrl = useMemo(() => {
    const msg = buildCartWhatsAppMessage({
      items: activeItems,
      subtotal: totals.subtotal,
      couponCode,
      couponDiscount: totals.couponDiscount,
      shippingFee: totals.shippingFee,
      grandTotal: totals.grandTotal,
      customer: {
        name: formData.name.trim() || "Customer",
        mobile: formData.mobile.trim(),
        city: `${formData.city.trim()}, ${formData.state.trim()} ${formData.pincode.trim()}`.trim(),
        address: formData.address.trim(),
        paymentMethod: "UPI",
      },
    });
    return buildWhatsAppUrl(msg);
  }, [activeItems, totals, couponCode, formData]);

  const validateStep1 = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setErrorText("Please enter your full name.");
      return false;
    }
    if (!/^\d{10}$/.test(formData.mobile.trim())) {
      setErrorText("Enter a valid 10-digit Indian mobile number.");
      return false;
    }
    if (!formData.city.trim() || !formData.state.trim()) {
      setErrorText("Please enter your city and state.");
      return false;
    }
    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      setErrorText("Enter a valid 6-digit India Post PIN code.");
      return false;
    }
    if (!formData.address.trim() || formData.address.trim().length < 6) {
      setErrorText("Please enter your street, house number, and landmark.");
      return false;
    }
    setErrorText(null);
    return true;
  };

  const handleContinueStep1 = () => {
    if (!validateStep1()) return;
    setCompletedSteps((p) => ({ ...p, 1: true }));
    setOpenStep(2);
  };

  const handleContinueStep2 = () => {
    setErrorText(null);
    setCompletedSteps((p) => ({ ...p, 2: true }));
    setOpenStep(3);
  };

  const handleConfirmOrder = async () => {
    if (!validateStep1()) {
      setOpenStep(1);
      return;
    }
    setSubmitting(true);
    setErrorText(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientRequestId,
          customer: {
            name: formData.name.trim(),
            phone: formData.mobile.trim(),
            email: formData.email.trim(),
            address: formData.address.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            pincode: formData.pincode.trim(),
          },
          items: activeItems.map((i) => ({ bookId: i.book.id, qty: i.qty })),
          couponCode: isDirectBuy ? null : couponCode,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorText(data.error || "Unable to place order. Please try again.");
        setSubmitting(false);
        return;
      }

      if (!isDirectBuy && cartSummary.items.length > 0) {
        clearCart();
      }

      router.push(
        `/order-confirmation/${encodeURIComponent(data.order.orderNumber)}?token=${encodeURIComponent(
          data.order.accessToken
        )}`
      );
    } catch {
      setErrorText("Network error while placing order. Please try again.");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-zinc-500">
        Preparing checkout...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-zinc-900 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Cart</span>
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
          Guest Checkout
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          {DELIVERY_LABEL} · Reserve your books and pay via UPI QR.
        </p>
      </div>

      {activeItems.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-zinc-900">No items ready for checkout</h2>
          <p className="text-sm text-zinc-500">
            Add at least one book to your cart before proceeding to checkout.
          </p>
          <Link
            href="/catalogue"
            className="inline-block px-6 py-3 rounded-xl bg-zinc-900 text-white text-sm font-bold"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Smooth Accordion Steps */}
          <div className="lg:col-span-7 space-y-4">
            {errorText && (
              <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {errorText}
              </div>
            )}

            {/* Step 1: Delivery Address */}
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenStep(openStep === 1 ? 2 : 1)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    1
                  </span>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-zinc-900">
                      Shipping &amp; Contact Details
                    </div>
                    {completedSteps[1] && openStep !== 1 && (
                      <div className="text-xs text-zinc-500 truncate max-w-xs sm:max-w-md">
                        {formData.name} · {formData.city} ({formData.pincode})
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {completedSteps[1] && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                      openStep === 1 ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openStep === 1 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24 }}
                    className="overflow-hidden border-t border-zinc-100"
                  >
                    <div className="p-5 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-700 mb-1">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Imtiyaz Ahmad"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-700 mb-1">
                            WhatsApp / Mobile Number (10 digits) *
                          </label>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="9876543210"
                            value={formData.mobile}
                            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-700 mb-1">
                            City *
                          </label>
                          <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            placeholder="e.g. Anantnag"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-700 mb-1">
                            State *
                          </label>
                          <input
                            type="text"
                            value={formData.state}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            placeholder="e.g. J&K"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-700 mb-1">
                            PIN Code *
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            value={formData.pincode}
                            onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                            placeholder="192101"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 tabular-nums"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          Email (optional)
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="reader@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          Complete Street Address &amp; Landmark *
                        </label>
                        <textarea
                          rows={2}
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="House No, Street / Mohalla, Landmark"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleContinueStep1}
                        className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition cursor-pointer"
                      >
                        Continue to Payment Method
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 2: Payment Method (Manual UPI) */}
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenStep(openStep === 2 ? 3 : 2)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    2
                  </span>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-zinc-900">
                      Payment Method: UPI QR
                    </div>
                    {completedSteps[2] && openStep !== 2 && (
                      <div className="text-xs text-zinc-500">Manual UPI Verification</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {completedSteps[2] && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                      openStep === 2 ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openStep === 2 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24 }}
                    className="overflow-hidden border-t border-zinc-100"
                  >
                    <div className="p-5 space-y-4">
                      <div className="p-4 rounded-xl bg-zinc-900 text-white space-y-2">
                        <div className="flex items-center gap-2 text-sm font-bold">
                          <QrCode className="w-4 h-4" />
                          <span>UPI QR Payment (GPay / PhonePe / Paytm / BHIM)</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          After placing your order, we will reserve your books and display our
                          business UPI QR code and exact payable amount. Send the payment screenshot
                          with your Order Number on WhatsApp for manual verification.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleContinueStep2}
                        className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition cursor-pointer"
                      >
                        Review Order
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 3: Order Review & Confirm */}
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenStep(3)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    3
                  </span>
                  <div className="font-bold text-sm sm:text-base text-zinc-900">
                    Review Items &amp; Place Order
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                    openStep === 3 ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {openStep === 3 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24 }}
                    className="overflow-hidden border-t border-zinc-100"
                  >
                    <div className="p-5 space-y-4">
                      <div className="space-y-3">
                        {activeItems.map(({ book, qty }) => (
                          <div
                            key={book.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                                <Image
                                  src={book.coverImage}
                                  alt={book.title}
                                  fill
                                  className="object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-zinc-900 truncate">{book.title}</div>
                                <div className="text-xs text-zinc-500">
                                  Qty: {qty} · {book.binding}
                                </div>
                              </div>
                            </div>
                            <span className="font-bold text-zinc-900 tabular-nums shrink-0">
                              {formatINR(book.price * qty)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleConfirmOrder}
                          className="w-full py-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-400 active:scale-[0.99] text-white font-bold text-sm sm:text-base transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ShieldCheck className="w-5 h-5" />
                          <span>
                            {submitting
                              ? "Reserving Stock & Placing Order..."
                              : `Place Order & Pay via UPI · ${formatINR(totals.grandTotal)}`}
                          </span>
                        </button>

                        <a
                          href={whatsappCheckoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3.5 rounded-xl border border-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-sm transition flex items-center justify-center gap-2"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Inquire on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Live Price Calculation */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 lg:sticky lg:top-28">
            <h2 className="font-bold text-base text-zinc-900 border-b border-zinc-100 pb-3">
              {isDirectBuy ? "Buy Now Summary" : "Price Calculation"}
            </h2>

            {isDirectBuy && directBook && (
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-zinc-900 truncate">{directBook.title}</p>
                  <p className="text-zinc-500">{formatINR(directBook.price)} each</p>
                </div>
                <div className="inline-flex items-center border border-zinc-300 bg-zinc-50 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDirectQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease Buy Now quantity"
                    className="p-1.5 text-zinc-700 hover:bg-zinc-200 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold tabular-nums">{directQty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDirectQty((q) => Math.min(Math.max(1, directBook.stock), q + 1))
                    }
                    aria-label="Increase Buy Now quantity"
                    className="p-1.5 text-zinc-700 hover:bg-zinc-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-sm text-zinc-600">
              <div className="flex justify-between">
                <span>
                  Subtotal ({activeItems.reduce((s, i) => s + i.qty, 0)}{" "}
                  {activeItems.reduce((s, i) => s + i.qty, 0) === 1 ? "book" : "books"})
                </span>
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {formatINR(totals.mrpTotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Catalog Savings</span>
                <span className="font-semibold text-emerald-700 tabular-nums">
                  −{formatINR(totals.mrpSavings)}
                </span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between">
                  <span>Coupon ({couponCode})</span>
                  <span className="font-semibold text-emerald-700 tabular-nums">
                    −{formatINR(totals.couponDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Across India</span>
                <span className="font-semibold text-emerald-700 tabular-nums">
                  {totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}
                </span>
              </div>

              <div className="border-t border-zinc-200 pt-3 flex justify-between items-baseline text-base font-black text-zinc-900">
                <span>Total Payable</span>
                <span className="text-xl tabular-nums">{formatINR(totals.grandTotal)}</span>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs text-zinc-700 flex items-center gap-2.5">
              <Truck className="w-4 h-4 shrink-0 text-zinc-800" />
              <span>{DELIVERY_LABEL} · Dispatched via India Post.</span>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs text-zinc-700 flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 shrink-0 text-zinc-800" />
              <span>Manual UPI verification · Final price verified by server.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-zinc-500">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
