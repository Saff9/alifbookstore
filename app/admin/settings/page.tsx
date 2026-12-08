"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Save, Upload, CheckCircle2 } from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { StoreSettingsDocument } from "@/lib/types";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";

function SettingsContent() {
  const { adminFetch, user } = useAdminAuth();
  const [form, setForm] = useState<StoreSettingsDocument>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await adminFetch<{ settings: StoreSettingsDocument }>("/api/admin/settings");
      setForm(res.settings);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQr(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "settings");
      const res = await adminFetch<{ url: string }>("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      setForm((prev) => ({ ...prev, upiQrImageUrl: res.url }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "QR upload failed.");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      const res = await adminFetch<{ settings: StoreSettingsDocument }>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setForm(res.settings);
      setSavedMsg(true);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-zinc-500 py-8">Loading store settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Store Settings</h1>
        <p className="text-xs text-zinc-500">
          Manage business WhatsApp number, UPI QR code, shipping fees, and policies
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900">Business &amp; WhatsApp Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Business Name</label>
              <input
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">
                WhatsApp Number (with country code, e.g. 917006494194)
              </label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Contact Email</label>
              <input
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Contact Phone</label>
              <input
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-zinc-700 block mb-1">Store Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900">Manual UPI Payment Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Business UPI ID</label>
              <input
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                placeholder="yourstore@okicici"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">UPI Payee Name</label>
              <input
                value={form.upiPayeeName}
                onChange={(e) => setForm({ ...form, upiPayeeName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <label className="font-semibold text-zinc-700 block">UPI QR Code Image</label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={form.upiQrImageUrl}
                  onChange={(e) => setForm({ ...form, upiQrImageUrl: e.target.value })}
                  placeholder="https://... or upload QR image"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingQr ? "Uploading..." : "Upload QR"}</span>
                  <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                </label>
              </div>
              {form.upiQrImageUrl && (
                <div className="relative w-36 h-36 rounded-xl overflow-hidden border border-zinc-200 bg-white">
                  <Image
                    src={form.upiQrImageUrl}
                    alt="Business UPI QR"
                    fill
                    className="object-contain p-2"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900">Shipping &amp; Policies</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Shipping Fee (₹)</label>
              <input
                type="number"
                min={0}
                value={form.shippingFee}
                onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-zinc-700 block mb-1">Low-Stock Alert At</label>
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="font-semibold text-zinc-700 block mb-1">Shipping Policy</label>
              <textarea
                rows={2}
                value={form.shippingPolicy}
                onChange={(e) => setForm({ ...form, shippingPolicy: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="font-semibold text-zinc-700 block mb-1">Return Policy</label>
              <textarea
                rows={2}
                value={form.returnPolicy}
                onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
          {savedMsg && (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Settings saved!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <SettingsContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
