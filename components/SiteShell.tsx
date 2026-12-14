"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Menu,
  X,
  Search,
  Home,
  BookOpen,
  ShoppingCart,
  ChevronRight,
  MapPin,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import {
  DELIVERY_LABEL,
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from "@/lib/books";
import { useStore } from "@/components/StoreProvider";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, cartSummary, toast, dismissToast, hydrated } = useStore();

  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [searchOpenPath, setSearchOpenPath] = useState<string | null>(null);
  const [headerQuery, setHeaderQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const drawerOpen = drawerPath === pathname;
  const setDrawerOpen = (open: boolean) => setDrawerPath(open ? pathname : null);
  const searchOpen = searchOpenPath === pathname;
  const setSearchOpen = (open: boolean) => setSearchOpenPath(open ? pathname : null);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen && !searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerPath(null);
        setSearchOpenPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, searchOpen]);

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    setSearchOpenPath(null);
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  };

  const floatingWhatsAppUrl =
    hydrated && cartSummary.items.length > 0
      ? buildWhatsAppUrl(
          buildCartWhatsAppMessage({
            items: cartSummary.items,
            subtotal: cartSummary.subtotal,
            shippingFee: cartSummary.shippingFee,
            grandTotal: cartSummary.totalBeforeCod,
          })
        )
      : buildWhatsAppUrl(
          "Assalamu Alaikum! I would like to inquire about or order books from Alif Bookstore."
        );

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7DFC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between relative gap-3">
          {/* Left / Desktop Brand + Nav (hidden when full-width search is open) */}
          {!searchOpen && (
            <div className="flex items-center gap-4 lg:gap-8 z-10 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                className="lg:hidden h-10 w-10 p-0 sm:h-11 sm:w-auto sm:px-4 rounded-[5px] border border-zinc-200 bg-white hover:bg-zinc-100 active:scale-95 transition flex items-center justify-center gap-2 text-zinc-800 cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
                <span className="hidden md:inline text-sm font-semibold">Menu</span>
              </button>

              <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 text-center pointer-events-auto">
                <Link href="/" className="inline-flex items-center gap-3 group">
                  <Image
                    src="/logo.svg"
                    alt="Alif Bookstore logo"
                    width={68}
                    height={68}
                    className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0"
                    priority
                  />
                  <div className="hidden sm:block text-left">
                    <span className="block text-xl font-black tracking-tight text-zinc-950 uppercase leading-none">
                      Alif Bookstore
                    </span>
                    <span className="block text-[10px] font-bold tracking-[0.18em] text-[#CD9C1D] uppercase mt-1">
                      Curated Islamic Books
                    </span>
                  </div>
                </Link>
              </div>

              <nav
                aria-label="Primary Navigation"
                className="hidden lg:flex items-center gap-8 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
              >
                {[
                  { label: "Home", href: "/" },
                  { label: "Catalogue", href: "/catalogue" },
                  { label: "About", href: "/about" },
                  { label: "Contact", href: "/contact" },
                ].map((navItem) => (
                  <Link
                    key={navItem.href}
                    href={navItem.href}
                    className={`relative py-1 text-sm font-extrabold uppercase tracking-wide transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#CD9C1D] after:transition-all after:duration-200 ${
                      pathname === navItem.href
                        ? "text-[#CD9C1D] after:w-full"
                        : "text-zinc-800 hover:text-[#CD9C1D] after:w-0 hover:after:w-full"
                    }`}
                  >
                    {navItem.label}
                  </Link>
                ))}
              </nav>
            </div>
          )}

          {/* Right: Full-Width Expandable Search & Desktop Cart */}
          {searchOpen ? (
            <motion.form
              initial={{ opacity: 0, scaleX: 0.92 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleHeaderSearch}
              className="flex items-center gap-2 w-full z-20 origin-right"
            >
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={headerQuery}
                  onChange={(e) => setHeaderQuery(e.target.value)}
                  placeholder="Search title, author, publisher, ISBN..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setHeaderQuery("");
                  }}
                  aria-label="Close search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.form>
          ) : (
            <div className="flex items-center gap-2 sm:gap-2.5 z-10 shrink-0 ml-auto">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search catalog"
                aria-expanded={searchOpen}
                className="h-10 w-10 p-0 sm:h-11 sm:w-auto sm:px-4 rounded-[5px] border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 transition inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
                <span className="hidden lg:inline text-sm font-medium">Search</span>
              </button>

              <Link
                href="/cart"
                aria-label="Shopping Cart"
                className={`relative h-10 w-10 p-0 sm:h-11 sm:w-auto sm:px-4 rounded-[5px] bg-zinc-900 hover:bg-zinc-800 active:scale-[0.98] transition text-white flex items-center justify-center gap-2 shadow-xs shrink-0 ${
                  pathname.startsWith("/cart") ? "ring-2 ring-offset-2 ring-zinc-900" : ""
                }`}
              >
                <FontAwesomeIcon icon={faCartShopping} className="w-4 h-4" />
                {hydrated && cartCount > 0 && (
                  <span className="sm:hidden absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#CD9C1D] text-zinc-950 text-[10px] font-black flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-semibold tabular-nums">
                  {hydrated ? `${cartCount} · ${formatINR(cartSummary.subtotal)}` : "Cart"}
                </span>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Slide-out Hamburger Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 h-dvh w-screen z-[55] bg-zinc-950/50 backdrop-blur-[2px]"
            />
            <motion.aside
              key="drawer-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              aria-label="Site Navigation"
              className="fixed top-0 left-0 h-dvh z-[60] w-[86vw] max-w-sm bg-white border-r border-zinc-200 shadow-2xl flex flex-col"
            >
              <div className="px-5 h-16 border-b border-zinc-200 flex items-center justify-between">
                <div>
                  <div className="font-black text-base tracking-tight uppercase text-zinc-900">
                    Alif Bookstore
                  </div>
                  <div className="text-[11px] text-zinc-500">Curated Islamic Scholarship</div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="space-y-1">
                  <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Menu
                  </div>
                  {[
                    { label: "Home", href: "/", icon: Home },
                    { label: "Book Catalogue", href: "/catalogue", icon: BookOpen },
                    {
                      label: `Cart${hydrated && cartCount ? ` (${cartCount})` : ""}`,
                      href: "/cart",
                      icon: ShoppingCart,
                    },
                    { label: "About Us", href: "/about", icon: BookOpen },
                    { label: "Contact Us", href: "/contact", icon: MessageCircle },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                          isActive
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-50" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-t border-zinc-200 bg-zinc-50 text-xs text-zinc-600 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-zinc-700 shrink-0" />
                <span>{DELIVERY_LABEL} · Free shipping over ₹500</span>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 pb-12">{children}</main>

      {/* Footer */}
      <footer className="bg-zinc-950 text-zinc-300 pt-14 pb-12 border-t-2 border-[#CD9C1D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          <div>
            <h3 className="text-white text-base font-bold uppercase tracking-tight mb-3">
              Alif Bookstore
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Authentic Islamic books in Roman, Urdu, and English, carefully packed and delivered
              safely across India.
            </p>
          </div>

          <nav aria-label="Footer Navigation">
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">
              Browse &amp; Account
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="hover:text-white transition">
                  Book Catalogue
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition">
                  Cart
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">
                  Admin
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">
              Dispatch &amp; Support
            </h4>
            <p className="text-sm text-zinc-400 mb-1.5">Achabal, Anantnag, J&amp;K</p>
            <p className="text-sm text-zinc-400 mb-3">Hamidseerat0@gmail.com</p>
            <div className="flex items-center gap-3 mb-3">
              <a
                href="https://instagram.com/alif_bookstore1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram (@alif_bookstore1)"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/instagram.png"
                  alt="Instagram"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
              <a
                href="https://www.facebook.com/share/1Bd5kxAAeB/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Page 1"
                title="Facebook"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/facebook.png"
                  alt="Facebook"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
              <a
                href="https://www.facebook.com/share/1EB74rsCof/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Page 2"
                title="Facebook (Page 2)"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/facebook.png"
                  alt="Facebook"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">
              Accepted Payments
            </h4>
            <p className="text-xs text-zinc-400 mb-3">
              UPI, Google Pay, PhonePe &amp; Direct Bank Account:
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {/* UPI Colored Icon */}
              <div
                title="UPI Payments"
                aria-label="UPI Payments"
                className="w-12 h-9 rounded-[5px] bg-white border border-zinc-700 flex items-center justify-center p-1"
              >
                <Image
                  src="/icons/upi.svg"
                  alt="UPI"
                  width={36}
                  height={24}
                  className="w-9 h-6 object-contain"
                />
              </div>

              {/* Google Pay Colored Icon */}
              <div
                title="Google Pay (GPay)"
                aria-label="Google Pay (GPay)"
                className="w-12 h-9 rounded-[5px] bg-white border border-zinc-700 flex items-center justify-center p-1.5"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              </div>

              {/* PhonePe Colored Icon */}
              <div
                title="PhonePe"
                aria-label="PhonePe"
                className="w-12 h-9 rounded-[5px] bg-white border border-zinc-700 flex items-center justify-center p-1"
              >
                <Image
                  src="/icons/phonepe.svg"
                  alt="PhonePe"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain"
                />
              </div>

              {/* Bank Account Transfer Colored Icon */}
              <div
                title="Bank Account Transfer"
                aria-label="Bank Account Transfer"
                className="w-12 h-9 rounded-[5px] bg-white border border-zinc-700 flex items-center justify-center p-1.5"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path fill="#1E3A8A" d="M12 2L2 7v2h20V7L12 2z" />
                  <path fill="#CD9C1D" d="M4 10h3v7H4zm6.5 0h3v7h-3zM17 10h3v7h-3z" />
                  <path fill="#1E3A8A" d="M2 18h20v3H2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <span>
            &copy; {new Date().getFullYear()} Alif Bookstore. All rights reserved.
          </span>
          <span className="text-[11px] text-zinc-400">
            Powered by{" "}
            <a
              href="https://owaisdar.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-zinc-200 hover:text-[#CD9C1D] transition"
            >
              Owais Dar
            </a>{" "}
            &amp;{" "}
            <a
              href="https://imtiyazkumar.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-zinc-200 hover:text-[#CD9C1D] transition"
            >
              Imtiyaz Kumar
            </a>
          </span>
          <span>Anantnag, Kashmir · All India Tracked Book Delivery</span>
        </div>
      </footer>

      {/* Floating WhatsApp Support / Order Button (Flaticon Icon Only) */}
      {!pathname.startsWith("/admin") && (
        <a
          href={floatingWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat or order on WhatsApp"
          title="Chat on WhatsApp"
          className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-40 hover:scale-105 active:scale-95 transition drop-shadow-xl"
        >
          <Image
            src="/icons/whatsapp.png"
            alt="WhatsApp"
            width={64}
            height={64}
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain"
          />
        </a>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-36 sm:bottom-20 right-4 sm:right-6 z-50 max-w-sm"
          >
            <div
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${
                toast.tone === "error"
                  ? "bg-red-950 text-white border-red-800"
                  : toast.tone === "success"
                  ? "bg-zinc-900 text-white border-zinc-700"
                  : "bg-white text-zinc-900 border-zinc-200"
              }`}
            >
              {toast.tone === "error" ? (
                <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
