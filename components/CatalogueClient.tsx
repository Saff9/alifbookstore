"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Book } from "@/lib/books";
import { buildBookListJsonLd } from "@/lib/seo";
import { bookDocumentToBook } from "@/lib/store-helpers";
import { BookDocument } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import BookCard from "@/components/BookCard";
import ShareButton from "@/components/ShareButton";

function CatalogInner({
  initialCat,
  initialQuery,
  initialBooks,
  initialTotal,
  initialTotalPages,
  categories,
}: {
  initialCat: string;
  initialQuery: string;
  initialBooks: Book[];
  initialTotal: number;
  initialTotalPages: number;
  categories: string[];
}) {
  const { registerBooks } = useStore();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [totalCount, setTotalCount] = useState(initialTotal);
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialBooks.length > 0) {
      registerBooks(initialBooks);
    }
  }, [initialBooks, registerBooks]);

  useEffect(() => {
    if (page === 1) return;
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
    });
    if (initialCat && initialCat !== "All") params.set("category", initialCat);
    if (initialQuery.trim()) params.set("q", initialQuery.trim());

    fetch(`/api/books?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items) {
          const mapped = (data.items as BookDocument[]).map(bookDocumentToBook);
          registerBooks(mapped);
          setBooks(mapped);
          setTotalPages(data.totalPages || 1);
          setTotalCount(data.total ?? mapped.length);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [page, initialCat, initialQuery, registerBooks]);

  const listJsonLd = buildBookListJsonLd(
    books,
    initialCat !== "All" ? `${initialCat} | Alif Bookstore` : "Alif Bookstore Catalogue"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 font-medium">
              Home
            </Link>
            <span>/</span>
            <span className="text-zinc-900 font-semibold">Book Catalogue</span>
          </nav>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight">
            {initialCat !== "All"
              ? initialCat
              : initialQuery
              ? `Results for "${initialQuery}"`
              : "Book Catalogue"}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-zinc-500 tabular-nums">
            {totalCount} {totalCount === 1 ? "edition" : "editions"}
          </span>
          <ShareButton
            title={
              initialCat !== "All"
                ? `${initialCat} | Alif Bookstore`
                : "Book Catalogue | Alif Bookstore"
            }
            label="Share Page"
          />
        </div>
      </div>

      {categories.length > 0 && (
        <nav aria-label="Book Categories" className="flex flex-wrap items-center gap-2">
          <Link
            href="/catalogue"
            className={`px-3 py-1.5 rounded-[5px] border text-xs font-bold transition ${
              initialCat === "All"
                ? "bg-[#18181B] text-white border-[#18181B]"
                : "bg-white text-zinc-700 border-[#E7DFC8] hover:border-[#CD9C1D]"
            }`}
          >
            All Books
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/catalogue?category=${encodeURIComponent(cat)}`}
              className={`px-3 py-1.5 rounded-[5px] border text-xs font-bold transition ${
                initialCat === cat
                  ? "bg-[#18181B] text-white border-[#18181B]"
                  : "bg-white text-zinc-700 border-[#E7DFC8] hover:border-[#CD9C1D]"
              }`}
            >
              {cat}
            </Link>
          ))}
        </nav>
      )}

      {loading ? (
        <div className="py-12 text-center text-xs text-zinc-500">Loading catalog...</div>
      ) : books.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-4">
          <p className="text-lg font-bold text-zinc-900">No books found</p>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[5px] bg-zinc-900 text-white text-xs font-bold"
          >
            View All Books
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[5px] border border-zinc-200 bg-white disabled:opacity-40 text-xs font-semibold cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-semibold text-zinc-600 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[5px] border border-zinc-200 bg-white disabled:opacity-40 text-xs font-semibold cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CatalogueContent({
  initialBooks,
  initialTotal,
  initialTotalPages,
  categories,
}: {
  initialBooks: Book[];
  initialTotal: number;
  initialTotalPages: number;
  categories: string[];
}) {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || searchParams.get("cat") || "All";
  const initialQuery = searchParams.get("q") || "";
  return (
    <CatalogInner
      key={`${initialCat}::${initialQuery}`}
      initialCat={initialCat}
      initialQuery={initialQuery}
      initialBooks={initialBooks}
      initialTotal={initialTotal}
      initialTotalPages={initialTotalPages}
      categories={categories}
    />
  );
}

export default function CatalogueClient(props: {
  initialBooks: Book[];
  initialTotal: number;
  initialTotalPages: number;
  categories: string[];
}) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-zinc-500">Loading catalog...</div>}>
      <CatalogueContent {...props} />
    </Suspense>
  );
}
