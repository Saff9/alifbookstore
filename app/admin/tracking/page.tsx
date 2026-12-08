"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Upload, Ban, Truck } from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { TrackingNumberDocument } from "@/lib/types";

function TrackingContent() {
  const { adminFetch, user } = useAdminAuth();
  const [items, setItems] = useState<TrackingNumberDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [csvText, setCsvText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await adminFetch<{ items: TrackingNumberDocument[] }>(
        `/api/admin/tracking?status=${encodeURIComponent(statusFilter)}`
      );
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, statusFilter, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUploadResult(null);
    setUploading(true);
    try {
      const res = await adminFetch<{
        added: number;
        skippedDuplicates: number;
        invalidCount: number;
      }>("/api/admin/tracking/upload", {
        method: "POST",
        body: JSON.stringify({ csvText }),
      });
      setUploadResult(
        `Added ${res.added} tracking number(s). Skipped ${res.skippedDuplicates} duplicate(s), ${res.invalidCount} invalid row(s).`
      );
      setCsvText("");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "CSV upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleVoid = async (id: string) => {
    if (!window.confirm(`Void tracking number ${id}? It will no longer be available.`)) return;
    await adminFetch(`/api/admin/tracking/${id}/void`, {
      method: "POST",
      body: JSON.stringify({ reason: "Voided by admin" }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">
          India Post Consignment Numbers
        </h1>
        <p className="text-xs text-zinc-500">
          Upload pre-issued India Post tracking numbers via CSV and assign them to verified orders
        </p>
      </div>

      {/* CSV Upload */}
      <form
        onSubmit={handleUpload}
        className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-zinc-700" />
            <h2 className="text-sm font-bold text-zinc-900">Upload Consignment Numbers (CSV)</h2>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Choose CSV File</span>
            <input type="file" accept=".csv,.txt" onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        <textarea
          rows={4}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder={"tracking_number\nEK123456789IN\nEK123456790IN"}
          className="w-full p-3 rounded-xl border border-zinc-200 font-mono text-xs"
        />

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}
        {uploadResult && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
            {uploadResult}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading || !csvText.trim()}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-bold cursor-pointer"
        >
          {uploading ? "Uploading..." : "Import Tracking Numbers"}
        </button>
      </form>

      {/* Filter & List */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Available", "Assigned", "Dispatched", "Voided"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? "bg-zinc-900 text-white"
                  : "bg-white border border-zinc-200 text-zinc-700"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <span className="text-xs text-zinc-500 font-semibold">{items.length} number(s)</span>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-zinc-500">Loading tracking numbers...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">No tracking numbers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Tracking #</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Assigned Order</th>
                  <th className="py-3 px-3">Uploaded</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {items.map((t) => (
                  <tr key={t.id} className="hover:bg-zinc-50">
                    <td className="py-3 px-4 font-mono font-bold text-zinc-900">
                      {t.trackingNumber}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          t.status === "Available"
                            ? "bg-emerald-100 text-emerald-800"
                            : t.status === "Assigned"
                            ? "bg-amber-100 text-amber-800"
                            : t.status === "Dispatched"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {t.assignedOrderId ? (
                        <Link
                          href={`/admin/orders/${t.assignedOrderId}`}
                          className="font-semibold text-zinc-900 underline"
                        >
                          {t.assignedOrderNumber || t.assignedOrderId}
                        </Link>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-zinc-500">
                      {new Date(t.uploadedAt).toLocaleDateString("en-IN")} · {t.uploadedBy}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {t.status === "Available" && (
                        <button
                          type="button"
                          onClick={() => handleVoid(t.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold cursor-pointer"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Void</span>
                        </button>
                      )}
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

export default function AdminTrackingPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <TrackingContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
