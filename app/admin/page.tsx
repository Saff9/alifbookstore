"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Package,
  BookOpen,
  AlertTriangle,
  Truck,
  Database,
  RefreshCw,
} from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { BookDocument, OrderDocument } from "@/lib/types";
import { formatINR } from "@/lib/books";

interface OverviewData {
  kpis: {
    totalOrders: number;
    pendingPayments: number;
    confirmedOrders: number;
    awaitingDispatch: number;
    totalBooks: number;
    activeBooks: number;
    lowStockBooksCount: number;
    availableTrackingNumbers: number;
  };
  recentOrders: OrderDocument[];
  lowStockBooks: BookDocument[];
}

function OverviewContent() {
  const { adminFetch, user } = useAdminAuth();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<OverviewData>("/api/admin/overview");
      setData(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await adminFetch("/api/admin/books/seed", { method: "POST" });
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to seed catalog.");
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-zinc-500 py-10">Loading dashboard overview...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-sm text-rose-800 space-y-3">
        <p className="font-semibold">{error}</p>
        <button
          type="button"
          onClick={load}
          className="px-3.5 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const kpis = [
    { label: "Total Orders", value: data.kpis.totalOrders, icon: ShoppingBag, href: "/admin/orders" },
    { label: "Pending Payments", value: data.kpis.pendingPayments, icon: Clock, href: "/admin/orders?paymentStatus=Pending" },
    { label: "Confirmed Orders", value: data.kpis.confirmedOrders, icon: CheckCircle2, href: "/admin/orders?paymentStatus=Verified" },
    { label: "Awaiting Dispatch", value: data.kpis.awaitingDispatch, icon: Package, href: "/admin/orders" },
    { label: "Total Books", value: data.kpis.totalBooks, icon: BookOpen, href: "/admin/books" },
    { label: "Low-Stock Books", value: data.kpis.lowStockBooksCount, icon: AlertTriangle, href: "/admin/books" },
    { label: "Available Tracking #s", value: data.kpis.availableTrackingNumbers, icon: Truck, href: "/admin/tracking" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Store Overview</h1>
          <p className="text-xs text-zinc-500">Live operational metrics from Cloud Firestore</p>
        </div>
        <div className="flex items-center gap-2">
          {data.kpis.totalBooks === 0 && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seeding ? "Importing..." : "Seed 27 Demo Books"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              href={k.href}
              className="bg-white border border-zinc-200 rounded-2xl p-4 hover:border-zinc-300 transition space-y-2"
            >
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-xs font-semibold">{k.label}</span>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-black text-zinc-900 tabular-nums">{k.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-zinc-600 hover:text-zinc-900">
              View all →
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {data.recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-zinc-50 -mx-2 px-2 rounded-lg transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">
                      {o.orderNumber} · {o.customer.name}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {o.orderStatus} · Payment: {o.paymentStatus}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-zinc-900 tabular-nums shrink-0">
                    {formatINR(o.grandTotal)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Low Stock Alert */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900">Low-Stock Books</h2>
            <Link href="/admin/books" className="text-xs font-semibold text-zinc-600 hover:text-zinc-900">
              Manage stock →
            </Link>
          </div>
          {data.lowStockBooks.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">All active books have healthy stock.</p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {data.lowStockBooks.map((b) => {
                const avail = b.stockQuantity - (b.reservedQuantity || 0);
                return (
                  <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{b.title}</p>
                      <p className="text-[11px] text-zinc-500">
                        Physical: {b.stockQuantity} · Reserved: {b.reservedQuantity || 0}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        avail <= 0
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {avail} avail
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <OverviewContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
