"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  ShoppingBag,
  Truck,
  ClipboardList,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useAdminAuth } from "./AdminAuthProvider";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/books", label: "Books & Stock", icon: BookOpen },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/tracking", label: "India Post Tracking", icon: Truck },
  { href: "/admin/inventory", label: "Inventory Logs", icon: ClipboardList },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, configured, signOut } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && configured && !user) {
      router.replace("/admin/login");
    }
  }, [loading, configured, user, router]);

  if (!configured) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-3">
          <h1 className="text-lg font-bold text-amber-950">Backend Configuration Required</h1>
          <p className="text-sm text-amber-900">
            Please add your Supabase credentials to{" "}
            <code className="px-1.5 py-0.5 bg-amber-100 rounded">.env.local</code> (see{" "}
            <code className="px-1.5 py-0.5 bg-amber-100 rounded">.env.example</code>) to enable
            the Admin Dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm font-semibold text-zinc-500">Verifying admin session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-zinc-50 flex flex-col lg:flex-row">
      {/* Mobile Admin Bar */}
      <div className="lg:hidden bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-zinc-900" />
          <span className="font-bold text-sm text-zinc-900">Admin Dashboard</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="p-2 rounded-lg border border-zinc-200 text-zinc-700"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } lg:block w-full lg:w-64 shrink-0 bg-white border-r border-zinc-200 p-4 space-y-6`}
      >
        <div className="hidden lg:flex items-center gap-2.5 px-2 pt-1">
          <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-900 leading-tight">Store Admin</p>
            <p className="text-[11px] text-zinc-500 truncate max-w-[160px]">{user.email}</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-zinc-200 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 transition"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push("/admin/login");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full">{children}</main>
    </div>
  );
}
