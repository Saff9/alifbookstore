"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, CheckCircle2, XCircle } from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import { CategoryDocument } from "@/lib/types";

function CategoriesContent() {
  const { adminFetch, user } = useAdminAuth();
  const [categories, setCategories] = useState<CategoryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await adminFetch<{ items: CategoryDocument[] }>("/api/admin/categories");
      setCategories(res.items);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), subtitle: subtitle.trim() }),
      });
      setName("");
      setSubtitle("");
      await load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CategoryDocument) => {
    await adminFetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH",
      body: JSON.stringify({ active: !c.active }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Categories</h1>
        <p className="text-xs text-zinc-500">Organize books into browsable storefront sections</p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[180px]">
          <label className="text-xs font-semibold text-zinc-700 block mb-1">Category Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Arabic Grammar"
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-semibold text-zinc-700 block mb-1">Subtitle</label>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Nahw & Sarf Classics"
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Adding..." : "Add Category"}</span>
        </button>
      </form>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 text-xs text-zinc-500">Loading categories...</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-zinc-900">{c.name}</p>
                  <p className="text-xs text-zinc-500">{c.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(c)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    c.active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-zinc-200 text-zinc-700"
                  }`}
                >
                  {c.active ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" /> Inactive
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <CategoriesContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
