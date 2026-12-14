"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Truck,
  MessageCircle,
  Minus,
  Plus,
  Copy,
  Check,
  Smartphone,
} from "lucide-react";
import {
  DELIVERY_LABEL,
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from "@/lib/books";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";
import { StoreSettingsDocument } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import BookCover from "@/components/BookCover";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const directId = searchParams.get("direct") || undefined;
  const initialDirectQty = Math.max(1, parseInt(searchParams.get("qty") || "1", 10) || 1);

  const { hydrated, cartSummary, couponCode, clearCart, findBook } = useStore();
  const [directQty, setDirectQty] = useState<number>(initialDirectQty);

  const [settings, setSettings] = useState<StoreSettingsDocument>(DEFAULT_STORE_SETTINGS);
  const [openStep, setOpenStep] = useState<1 | 2>(1);
  const [step1Done, setStep1Done] = useState(false);
  const [sentOrderUrl, setSentOrderUrl] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    pincode: "",
    address: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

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

  const upiDeepLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: settings.upiId,
      pn: settings.upiPayeeName,
      am: String(totals.grandTotal),
      cu: "INR",
      tn: "Alif Bookstore Order",
    });
    return `upi://pay?${params.toString()}`;
  }, [settings.upiId, settings.upiPayeeName, totals.grandTotal]);

  const whatsappCheckoutUrl = useMemo(() => {
    const baseMsg = buildCartWhatsAppMessage({
      items: activeItems,
      subtotal: totals.subtotal,
      couponCode: isDirectBuy ? null : couponCode,
      couponDiscount: totals.couponDiscount,
      shippingFee: totals.shippingFee,
      grandTotal: totals.grandTotal,
      customer: {
        name: formData.name.trim() || "Customer",
        mobile: formData.mobile.trim(),
        city: `${formData.city.trim()}, ${formData.state.trim()} ${formData.pincode.trim()}`.trim(),
        address: formData.address.trim(),
        paymentMethod: "UPI / Bank Transfer (Screenshot attached in WhatsApp)",
      },
    });
    return buildWhatsAppUrl(
      `${baseMsg}\n\nPlease find my UPI payment screenshot attached below.`
    );
  }, [activeItems, totals, isDirectBuy, couponCode, formData]);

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
    setStep1Done(true);
    setOpenStep(2);
  };

  const handleCopyUpi = async () => {
    const text = settings.upiId;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopiedUpi(true);
        setTimeout(() => setCopiedUpi(false), 1800);
      } catch {
        setErrorText(`Copy UPI ID manually: ${text}`);
      }
    }
  };

  const handleSendWhatsAppOrder = () => {
    if (!validateStep1()) {
      setOpenStep(1);
      return;
    }
    const url = whatsappCheckoutUrl;
    window.open(url, "_blank", "noopener,noreferrer");
    setSentOrderUrl(url);
    if (!isDirectBuy && cartSummary.items.length > 0) {
      clearCart();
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
          {DELIVERY_LABEL} · Enter your details, pay via UPI, and send your screenshot on WhatsApp.
        </p>
      </div>

      {sentOrderUrl ? (
        <div className="bg-white border border-[#E7DFC8] rounded-[5px] p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900">Your WhatsApp Order Is Ready</h2>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Your shipping details and selected books are ready in WhatsApp. Please attach your UPI
            payment screenshot directly in the WhatsApp chat to confirm your order.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={sentOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[5px] bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Again</span>
            </a>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[5px] bg-[#CD9C1D] hover:bg-[#b88a16] text-zinc-950 text-xs sm:text-sm font-bold transition"
            >
              <span>View Catalogue</span>
            </Link>
          </div>
        </div>
      ) : activeItems.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-zinc-900">No items ready for checkout</h2>
          <p className="text-sm text-zinc-500">
            Add at least one book to your cart before proceeding to checkout.
          </p>
          <Link
            href="/catalogue"
            className="inline-block px-6 py-3 rounded-[5px] bg-[#CD9C1D] hover:bg-[#b88a16] text-zinc-950 text-sm font-bold transition"
          >
            View Catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 2-Step Checkout */}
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
                    {step1Done && openStep !== 1 && (
                      <div className="text-xs text-zinc-500 truncate max-w-xs sm:max-w-md">
                        {formData.name} · {formData.city} ({formData.pincode})
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {step1Done && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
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
                            placeholder="Enter your full name"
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
                            placeholder="10-digit mobile number"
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
                            placeholder="Enter your city"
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
                            placeholder="Enter your state"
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
                            placeholder="6-digit PIN code"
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
                          placeholder="you@example.com"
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
                          placeholder="House no., street, locality, landmark"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleContinueStep1}
                        className="px-6 py-3 rounded-[5px] bg-[#CD9C1D] hover:bg-[#b88a16] text-zinc-950 text-xs font-bold transition cursor-pointer"
                      >
                        Continue to Payment &amp; WhatsApp
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 2: UPI Payment & Send on WhatsApp */}
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenStep(2)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    2
                  </span>
                  <div className="font-bold text-sm sm:text-base text-zinc-900">
                    Pay via UPI &amp; Send Order on WhatsApp
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                    openStep === 2 ? "rotate-180" : ""
                  }`}
                />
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
                      <div className="bg-[#F6F3EB] border border-[#E7DFC8] rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                        <div className="sm:col-span-5 flex justify-center">
                          <img
                            src={settings.upiQrImageUrl || "/upi-qr.png"}
                            alt="Alif Bookstore PhonePe UPI QR"
                            className="w-52 sm:w-56 max-h-72 object-contain bg-black p-1.5 rounded-xl border border-[#E7DFC8] shadow-sm"
                          />
                        </div>

                        <div className="sm:col-span-7 space-y-3 text-xs">
                          <div>
                            <span className="text-zinc-500 block">Amount Payable</span>
                            <span className="text-lg font-black text-zinc-950 tabular-nums">
                              {formatINR(totals.grandTotal)}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block">UPI ID ({settings.upiPayeeName})</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <code className="px-2.5 py-1 bg-white border border-[#E7DFC8] rounded text-xs font-bold text-zinc-900">
                                {settings.upiId}
                              </code>
                              <button
                                type="button"
                                onClick={handleCopyUpi}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] border border-zinc-300 bg-white hover:bg-zinc-100 text-[11px] font-semibold cursor-pointer"
                              >
                                {copiedUpi ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-700" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          <a
                            href={upiDeepLink}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#18181B] hover:bg-zinc-800 text-white text-xs font-bold transition"
                          >
                            <Smartphone className="w-3.5 h-3.5 text-[#CD9C1D]" />
                            <span>Pay via UPI App (GPay / PhonePe / Paytm)</span>
                          </a>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        {activeItems.map(({ book, qty }) => (
                          <div
                            key={book.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                                <BookCover
                                  title={book.title}
                                  author={book.author}
                                  coverUrl={book.coverImage}
                                  sizes="48px"
                                  className="object-cover"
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

                      <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
                        After paying via UPI, click below to open WhatsApp with your order details
                        and attach your payment screenshot directly in the chat.
                      </p>

                      <button
                        type="button"
                        onClick={handleSendWhatsAppOrder}
                        className="w-full py-4 rounded-[5px] bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold text-sm sm:text-base transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>Send Order &amp; Screenshot on WhatsApp · {formatINR(totals.grandTotal)}</span>
                      </button>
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
              <MessageCircle className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>Pay via UPI &amp; attach your screenshot directly in WhatsApp.</span>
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
