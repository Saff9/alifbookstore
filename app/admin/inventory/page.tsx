"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { InventoryLogDocument } from "@/lib/types";

function InventoryLogsContent() {
  const { adminFetch, user } = useAdminAuth();
  const [logs, setLogs] = useState<InventoryLogDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await adminFetch<{ items: InventoryLogDocument[] }>(
        "/api/admin/inventory-logs"
      );
      setLogs(res.items);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Inventory Logs</h1>
        <p className="text-xs text-zinc-500">
          Audit trail of stock additions, reservations, payment confirmations, and cancellations
        </p>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-zinc-500">Loading inventory logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">No inventory activity yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-3">Book</th>
                  <th className="py-3 px-3">Event</th>
                  <th className="py-3 px-3">Stock Δ</th>
                  <th className="py-3 px-3">Reserved Δ</th>
                  <th className="py-3 px-3">By</th>
                  <th className="py-3 px-4">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 px-4 text-zinc-500 whitespace-nowrap">
                      {new Date(l.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-zinc-900 max-w-[200px] truncate">
                      {l.bookTitle}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-800 font-semibold">
                        {l.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      {l.quantityDelta > 0 ? `+${l.quantityDelta}` : l.quantityDelta} ({l.stockAfter})
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      {l.reservedDelta > 0 ? `+${l.reservedDelta}` : l.reservedDelta} ({l.reservedAfter})
                    </td>
                    <td className="py-2.5 px-3 text-zinc-600">{l.performedBy}</td>
                    <td className="py-2.5 px-4 text-zinc-500">{l.note}</td>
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

export default function AdminInventoryPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <InventoryLogsContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
