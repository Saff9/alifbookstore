"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Archive,
  CheckCircle2,
  Upload,
  Package,
  Trash2,
  X,
} from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import AdminShell from "@/components/admin/AdminShell";
import BookCover from "@/components/BookCover";
import { BookDocument, CategoryDocument } from "@/lib/types";
import { formatINR } from "@/lib/books";

const EMPTY_BOOK = {
  id: "",
  title: "",
  subtitle: "",
  author: "",
  publisher: "",
  category: "Tafsir",
  price: 0,
  mrp: 0,
  stockQuantity: 10,
  isbn: "",
  sku: "",
  language: "English",
  binding: "Hardcover",
  pages: 250,
  dimensions: "",
  coverImage: "",
  description: "",
  featured: false,
  bestseller: false,
  active: true,
};

function BooksContent() {
  const { adminFetch, user } = useAdminAuth();
  const [books, setBooks] = useState<BookDocument[]>([]);
  const [categories, setCategories] = useState<CategoryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [createdToday, setCreatedToday] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(15);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [stockModalBook, setStockModalBook] = useState<BookDocument | null>(null);
  const [stockValue, setStockValue] = useState(0);
  const [stockLogType, setStockLogType] = useState<"new_stock" | "stock_adjustment" | "damaged_removed">("new_stock");
  const [stockNote, setStockNote] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<BookDocument | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showNotice = useCallback((type: "success" | "error", text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        status: statusFilter,
        category: catFilter,
      });
      if (query.trim()) params.set("q", query.trim());

      const [bRes, cRes] = await Promise.all([
        adminFetch<{
          items: BookDocument[];
          total: number;
          page: number;
          totalPages: number;
          createdToday?: number;
          dailyLimit?: number;
        }>(`/api/admin/books?${params.toString()}`),
        adminFetch<{ items: CategoryDocument[] }>("/api/admin/categories"),
      ]);
      setBooks(bRes.items ?? []);
      setTotal(bRes.total ?? 0);
      setTotalPages(bRes.totalPages ?? 1);
      setCreatedToday(bRes.createdToday ?? 0);
      setDailyLimit(bRes.dailyLimit ?? 15);
      setCategories(cRes.items ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load books.");
    } finally {
      setLoading(false);
    }
  }, [adminFetch, user, page, query, catFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = books;

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_BOOK,
      category: categories[0]?.name || "Tafsir",
    });
    setModalOpen(true);
  };

  const openEdit = (b: BookDocument) => {
    setEditingId(b.id);
    setForm({
      id: b.id,
      title: b.title,
      subtitle: b.subtitle || "",
      author: b.author,
      publisher: b.publisher || "",
      category: b.category,
      price: b.price,
      mrp: b.mrp || b.originalPrice || b.price,
      stockQuantity: b.stockQuantity,
      isbn: b.isbn || "",
      sku: b.sku || "",
      language: b.language || "English",
      binding: b.binding || "Hardcover",
      pages: b.pages || 0,
      dimensions: b.dimensions || "",
      coverImage: b.coverImage,
      description: b.description || "",
      featured: Boolean(b.featured),
      bestseller: Boolean(b.bestseller),
      active: Boolean(b.active),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "books");
      const res = await adminFetch<{ url: string }>("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      setForm((prev) => ({ ...prev, coverImage: res.url }));
      showNotice("success", "Cover image uploaded.");
    } catch (err: unknown) {
      showNotice("error", err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await adminFetch<{ book: BookDocument }>(`/api/admin/books/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        setBooks((prev) => prev.map((item) => (item.id === editingId ? res.book : item)));
        showNotice("success", `Updated "${res.book.title}".`);
      } else {
        const res = await adminFetch<{ book: BookDocument }>("/api/admin/books", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setBooks((prev) => [res.book, ...prev].slice(0, 20));
        setTotal((t) => t + 1);
        setCreatedToday((c) => c + 1);
        showNotice("success", `Added "${res.book.title}".`);
      }
      setModalOpen(false);
    } catch (err: unknown) {
      showNotice("error", err instanceof Error ? err.message : "Failed to save book.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (b: BookDocument) => {
    try {
      const res = await adminFetch<{ book: BookDocument }>(`/api/admin/books/${b.id}`, {
        method: "PATCH",
        body: JSON.stringify({ active: !b.active }),
      });
      setBooks((prev) => prev.map((item) => (item.id === b.id ? res.book : item)));
      showNotice(
        "success",
        res.book.active ? `Activated "${b.title}".` : `Archived "${b.title}".`
      );
    } catch (err: unknown) {
      showNotice("error", err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/books/${target.id}`, {
        method: "DELETE",
      });
      const remaining = books.filter((item) => item.id !== target.id);
      setBooks(remaining);
      setTotal((t) => Math.max(0, t - 1));
      setDeleteTarget(null);
      showNotice("success", `Deleted "${target.title}".`);
      if (remaining.length === 0 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
    } catch (err: unknown) {
      showNotice("error", err instanceof Error ? err.message : "Failed to delete book.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalBook) return;
    setSaving(true);
    try {
      const res = await adminFetch<{ book: BookDocument }>(`/api/admin/books/${stockModalBook.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          stockQuantity: stockValue,
          stockLogType,
          stockNote: stockNote || "Admin stock adjustment",
        }),
      });
      setBooks((prev) => prev.map((item) => (item.id === stockModalBook.id ? res.book : item)));
      setStockModalBook(null);
      showNotice("success", `Updated stock for "${res.book.title}".`);
    } catch (err: unknown) {
      showNotice("error", err instanceof Error ? err.message : "Failed to update stock.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">Books &amp; Inventory</h1>
          <p className="text-xs text-zinc-500">
            {total} books total · Added today:{" "}
            <span
              className={
                createdToday >= dailyLimit ? "font-bold text-rose-700" : "font-semibold text-zinc-700"
              }
            >
              {createdToday} / {dailyLimit}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={createdToday >= dailyLimit}
          title={
            createdToday >= dailyLimit
              ? `Daily limit of ${dailyLimit} books reached`
              : "Add a new book"
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[5px] bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:text-zinc-500 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed transition"
        >
          <Plus className="w-4 h-4" />
          <span>{createdToday >= dailyLimit ? "Daily Limit Reached" : "Add New Book"}</span>
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[5px] border text-xs font-semibold ${
            notice.type === "success"
              ? "bg-[#F6F3EB] border-[#CD9C1D] text-zinc-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="p-1 hover:bg-black/5 rounded-[5px] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search title, author, ISBN, SKU..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs sm:text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
        >
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-zinc-500">Loading books...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">
            No books found. Click &ldquo;Add New Book&rdquo; or seed demo books from Overview.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Book</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">Stock (Avail / Phys / Res)</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((b) => {
                  const avail = b.stockQuantity - (b.reservedQuantity || 0);
                  return (
                    <tr key={b.id} className="hover:bg-zinc-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-zinc-100 shrink-0 border border-zinc-200">
                            <BookCover
                              title={b.title}
                              author={b.author}
                              coverUrl={b.coverImage}
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-[240px]">
                            <p className="font-bold text-zinc-900 truncate">{b.title}</p>
                            <p className="text-[11px] text-zinc-500 truncate">{b.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-medium text-zinc-700">{b.category}</td>
                      <td className="py-3 px-3 font-bold text-zinc-900 tabular-nums">
                        {formatINR(b.price)}
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <span
                          className={`font-bold ${
                            avail <= 0
                              ? "text-rose-700"
                              : avail <= 5
                              ? "text-amber-700"
                              : "text-emerald-700"
                          }`}
                        >
                          {avail}
                        </span>{" "}
                        <span className="text-zinc-400">
                          ({b.stockQuantity} / {b.reservedQuantity || 0})
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            b.active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-zinc-200 text-zinc-700"
                          }`}
                        >
                          {b.active ? "Active" : "Archived"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setStockModalBook(b);
                            setStockValue(b.stockQuantity);
                            setStockLogType("new_stock");
                            setStockNote("");
                          }}
                          title="Adjust stock"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-semibold cursor-pointer"
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>Stock</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(b)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-semibold cursor-pointer"
                        >
                          {b.active ? (
                            <>
                              <Archive className="w-3.5 h-3.5" />
                              <span>Archive</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          title="Delete book"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] border border-rose-200 bg-white hover:bg-rose-600 hover:text-white hover:border-rose-600 text-rose-700 font-semibold transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between text-xs text-zinc-600 pt-1">
          <span>
            Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} books)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Book Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-2xl w-full p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingId ? "Edit Book" : "Add New Book"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-semibold text-zinc-700 block mb-1">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Author *</label>
                  <input
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price || ""}
                    placeholder="e.g. 350"
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Original Price / MRP (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.mrp || ""}
                    placeholder="e.g. 500"
                    onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                {!editingId && (
                  <div>
                    <label className="font-semibold text-zinc-700 block mb-1">Initial Stock *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.stockQuantity}
                      onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">ISBN / SKU</label>
                  <input
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                    placeholder="978-..."
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Language</label>
                  <input
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Binding</label>
                  <select
                    value={form.binding}
                    onChange={(e) => setForm({ ...form, binding: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-white"
                  >
                    <option value="Hardcover">Hardcover</option>
                    <option value="Paperback">Paperback</option>
                    <option value="Boxed Set">Boxed Set</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">No. of Pages</label>
                  <input
                    type="number"
                    min={0}
                    value={form.pages || ""}
                    onChange={(e) => setForm({ ...form, pages: Number(e.target.value) || 0 })}
                    placeholder="250"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Size / Dimensions</label>
                  <input
                    value={form.dimensions}
                    onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                    placeholder="e.g. 14 x 21 cm"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Publisher</label>
                  <input
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    placeholder="e.g. Darussalam"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-zinc-700 block mb-1">Cover Image</label>
                  <div className="flex items-center gap-3">
                    <input
                      value={form.coverImage}
                      placeholder="Optional: upload cover or leave blank for auto cover"
                      onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-zinc-700 block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
                  />
                  Bestseller
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  Active on Storefront
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-zinc-900 text-white font-bold cursor-pointer"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {stockModalBook && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">Update Stock</h2>
              <button type="button" onClick={() => setStockModalBook(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-600 font-medium">{stockModalBook.title}</p>
            <p className="text-[11px] text-zinc-500">
              Currently reserved: {stockModalBook.reservedQuantity || 0} (Physical stock cannot be
              lower than reserved quantity)
            </p>
            <form onSubmit={handleSaveStock} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">New Physical Stock Quantity</label>
                <input
                  type="number"
                  min={stockModalBook.reservedQuantity || 0}
                  required
                  value={stockValue}
                  onChange={(e) => setStockValue(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Log Reason</label>
                <select
                  value={stockLogType}
                  onChange={(e) =>
                    setStockLogType(
                      e.target.value as "new_stock" | "stock_adjustment" | "damaged_removed"
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-white"
                >
                  <option value="new_stock">New Stock Received</option>
                  <option value="stock_adjustment">Manual Stock Adjustment</option>
                  <option value="damaged_removed">Damaged / Removed Stock</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Note</label>
                <input
                  value={stockNote}
                  onChange={(e) => setStockNote(e.target.value)}
                  placeholder="e.g. Received 20 copies from Darussalam"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStockModalBook(null)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-white font-bold"
                >
                  {saving ? "Updating..." : "Update Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[5px] border border-[#E7DFC8] max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#18181B] px-5 py-3.5 flex items-center justify-between border-b-2 border-[#CD9C1D]">
              <h2 className="text-sm font-bold text-white">Delete Book</h2>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                Are you sure you want to permanently delete{" "}
                <span className="font-bold text-zinc-950">&ldquo;{deleteTarget.title}&rdquo;</span>?
                This will remove the book and its uploaded Cloudinary images.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-[5px] border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDelete}
                  className="px-4 py-2 rounded-[5px] bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Delete Permanently"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminBooksPage() {
  return (
    <AdminAuthProvider>
      <AdminShell>
        <BooksContent />
      </AdminShell>
    </AdminAuthProvider>
  );
}
