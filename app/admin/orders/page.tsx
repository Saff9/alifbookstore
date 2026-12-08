"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { Search, ChevronRight, Clock } from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { OrderDocument } from "@/lib/types";
import { formatINR } from "@/lib/books";

function OrdersContent() {
  const { adminFetch, user } = useAdminAuth();
  const [orders, setOrders] = useState<OrderDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [orderFilter, setOrderFilter] = useState("All");
  const [expiring, setExpiring] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await adminFetch<{ items: OrderDocument[] }>("/api/admin/orders");
      setOrders(res.items);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter !== "All" && o.paymentStatus !== paymentFilter) return false;
      if (orderFilter !== "All" && o.orderStatus !== orderFilter) return false;
      if (query) {
        return (
          o.orderNumber.toLowerCase().includes(query) ||
          o.customer.name.toLowerCase().includes(query) ||
          o.customer.phone.toLowerCase().includes(query) ||
          (o.trackingNumber || "").toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [orders, q, paymentFilter, orderFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Orders</h1>
          <p className="text-xs text-zinc-500">
            Verify manual UPI payments, assign India Post tracking numbers, and manage dispatch
          </p>
        </div>
        <button
          type="button"
          disabled={expiring}
          onClick={async () => {
            setExpiring(true);
            try {
              const res = await adminFetch<{ expiredCount: number }>(
                "/api/admin/orders/expire-stale",
                { method: "POST" }
              );
              alert(`Released expired reservations for ${res.expiredCount} unpaid order(s).`);
              await load();
            } catch (err: unknown) {
              alert(err instanceof Error ? err.message : "Failed to expire reservations.");
            } finally {
              setExpiring(false);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{expiring ? "Checking..." : "Release Expired Reservations"}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search order #, customer, phone, tracking..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs sm:text-sm"
          />
        </div>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
        >
          <option value="All">All Payments</option>
          <option value="Pending">Pending</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
          <option value="Refunded">Refunded</option>
        </select>
        <select
          value={orderFilter}
          onChange={(e) => setOrderFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
        >
          <option value="All">All Order Statuses</option>
          <option value="Pending Payment">Pending Payment</option>
          <option value="Payment Verified">Payment Verified</option>
          <option value="Processing">Processing</option>
          <option value="Tracking Number Assigned">Tracking Number Assigned</option>
          <option value="Dispatched">Dispatched</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-zinc-500">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">No orders match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Items</th>
                  <th className="py-3 px-3">Total</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3">Order Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-zinc-50">
                    <td className="py-3 px-4 font-bold text-zinc-900 whitespace-nowrap">
                      {o.orderNumber}
                      <div className="text-[10px] font-normal text-zinc-400">
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-zinc-900">{o.customer.name}</p>
                      <p className="text-[11px] text-zinc-500">{o.customer.phone}</p>
                    </td>
                    <td className="py-3 px-3 text-zinc-700">
                      {o.items.reduce((s, i) => s + i.qty, 0)} book(s)
                    </td>
                    <td className="py-3 px-3 font-bold text-zinc-900 tabular-nums">
                      {formatINR(o.grandTotal)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          o.paymentStatus === "Verified"
                            ? "bg-emerald-100 text-emerald-800"
                            : o.paymentStatus === "Pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-800">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold"
                      >
                        <span>Manage</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <OrdersContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
