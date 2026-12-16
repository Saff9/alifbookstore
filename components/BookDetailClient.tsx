"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import BookCover from "@/components/BookCover";
import {
  CheckCircle2,
  Minus,
  Plus,
  Star,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCartShopping,
  faShieldHalved,
  faTruckFast,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { BOOKS, Book, DELIVERY_LABEL, formatINR } from "@/lib/books";
import { bookDocumentToBook } from "@/lib/store-helpers";
import { BookDocument } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import BookCard from "@/components/BookCard";
import ShareButton from "@/components/ShareButton";

function BookDetailInner({ book }: { book: Book }) {
  const router = useRouter();
  const { addToCart } = useStore();

  const images = book.gallery && book.gallery.length > 0 ? book.gallery : [book.coverImage];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const relatedBooks = BOOKS.filter((b) => b.id !== book.id).slice(0, 4);

  const handleAddToCart = () => {
    addToCart(book.id, qty);
  };

  const handleBuyNow = () => {
    router.push(`/checkout?direct=${encodeURIComponent(book.id)}&qty=${qty}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-10">
      {/* Breadcrumb above title/content for mobile, iOS & desktop */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-zinc-500 overflow-x-auto whitespace-nowrap pb-1"
      >
        <Link href="/" className="hover:text-zinc-900 font-medium">
          Home
        </Link>
        <span>/</span>
        <Link href="/catalogue" className="hover:text-zinc-900 font-medium">
          Book Catalogue
        </Link>
        <span>/</span>
        <span className="text-zinc-900 font-semibold truncate max-w-[200px] sm:max-w-md">
          {book.title}
        </span>
      </nav>

      {/* ~55% / 45% Asymmetric Two-Column Split matching alifthebookstore symmetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left (~55% -> 7 cols): Single Image Frame with Left/Right Arrow Navigation */}
        <div className="lg:col-span-7">
          <div className="relative aspect-square w-full overflow-hidden bg-white border border-[#E7DFC8]">
            <BookCover
              title={book.title}
              author={book.author}
              coverUrl={images[activeImageIdx] || book.coverImage}
              alt={`${book.title} — image ${activeImageIdx + 1}`}
              priority
              sizes="(max-width: 1024px) 95vw, 55vw"
              className="object-cover"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                  }
                  aria-label="Previous book image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-950/80 hover:bg-[#CD9C1D] text-white hover:text-zinc-950 flex items-center justify-center transition cursor-pointer shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                  aria-label="Next book image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-950/80 hover:bg-[#CD9C1D] text-white hover:text-zinc-950 flex items-center justify-center transition cursor-pointer shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-zinc-950/75 px-2.5 py-1.5">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`h-2 transition-all cursor-pointer ${
                        activeImageIdx === i ? "w-5 bg-[#CD9C1D]" : "w-2 bg-zinc-400"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right (~45% -> 5 cols): Structured Book Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#CD9C1D]">
              Alif Bookstore {book.publisher ? `· ${book.publisher}` : ""}
            </div>

            <h1 className="text-xl sm:text-2xl font-[family-name:var(--font-inter)] font-bold text-zinc-900 leading-tight">
              {book.title}
            </h1>
            {book.subtitle && <p className="text-xs sm:text-sm text-zinc-600">{book.subtitle}</p>}
            {book.arabicTitle && (
              <p className="text-sm font-medium text-zinc-500">{book.arabicTitle}</p>
            )}
          </div>

          {/* Price & Rating */}
          <div className="space-y-2 border-t border-zinc-200 pt-4">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              {book.mrp > book.price && (
                <span className="text-sm text-zinc-400 line-through tabular-nums">
                  {formatINR(book.mrp)}
                </span>
              )}
              <span className="text-2xl font-black text-zinc-900 tabular-nums">
                {formatINR(book.price)}
              </span>
              {book.discount > 0 && (
                <span className="px-2 py-0.5 bg-[#CD9C1D] text-zinc-950 text-[10px] font-bold uppercase tracking-wider tabular-nums">
                  {book.discount}% OFF
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span>Shipping calculated at checkout · {book.stock} in stock</span>
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
                <Star className="w-3.5 h-3.5 fill-[#CD9C1D] text-[#CD9C1D]" />
                {book.rating.toFixed(1)} ({book.reviewCount})
              </span>
            </div>
          </div>

          {/* Quantity & Stacked Purchase Controls (Sharp Corners) */}
          <div className="space-y-3 border-t border-zinc-200 pt-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                Quantity
              </span>
              <div className="inline-flex items-center border border-zinc-900 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, book.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className="h-12 w-full px-6 rounded-[5px] border border-zinc-900 bg-white hover:bg-zinc-900 hover:text-white hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99] font-bold text-xs sm:text-sm text-zinc-900 transition-all duration-200 ease-out flex items-center justify-center gap-2 cursor-pointer"
              >
                <FontAwesomeIcon icon={faCartShopping} className="w-4 h-4" />
                <span>Add to Cart · {formatINR(book.price * qty)}</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 w-full px-6 rounded-[5px] bg-[#CD9C1D] hover:bg-[#b88a16] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(205,156,29,0.35)] active:translate-y-0 active:scale-[0.99] text-zinc-950 font-bold text-xs sm:text-sm transition-all duration-200 ease-out flex items-center justify-center cursor-pointer"
              >
                Buy Now
              </button>
              <ShareButton
                title={`${book.title} | Alif Bookstore`}
                text={`Check out "${book.title}" by ${book.author} on Alif Bookstore`}
                url={`https://alifbookstore.in/book?id=${encodeURIComponent(book.id)}`}
                label="Share This Book"
                className="h-10 w-full px-4 rounded-[5px] border border-[#E7DFC8] bg-[#F6F3EB] hover:border-[#CD9C1D] text-xs font-bold text-zinc-900 transition flex items-center justify-center gap-2 cursor-pointer"
              />
            </div>
          </div>

          {/* Stacked Key-Value Specifications */}
          <div className="border-t border-zinc-200 pt-4 space-y-1.5 text-xs">
            {[
              { label: "AUTHOR", value: book.author },
              { label: "LANGUAGE", value: book.language },
              { label: "BINDING", value: book.binding },
              { label: "NO. OF PAGES", value: book.pages ? `${book.pages} pages` : "—" },
              { label: "SIZE", value: book.dimensions || "—" },
              { label: "ISBN", value: book.isbn || "—" },
              { label: "PUBLISHER", value: book.publisher || "—" },
            ].map((spec) => (
              <div key={spec.label} className="flex items-baseline gap-2">
                <span className="font-bold text-zinc-900 uppercase tracking-wide shrink-0">
                  {spec.label}:
                </span>
                <span className="text-zinc-700">{spec.value}</span>
              </div>
            ))}
          </div>

          {/* Concise Point-to-Point Highlights */}
          <div className="border-t border-zinc-200 pt-4 space-y-2.5">
            <h2 className="font-[family-name:var(--font-inter)] font-bold text-zinc-900 text-sm">
              Key Details
            </h2>
            {book.highlights.length > 0 && (
              <ul className="space-y-1.5 text-xs text-zinc-700">
                {book.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
            {book.description && (
              <p className="text-xs text-zinc-600 leading-relaxed pt-1">{book.description}</p>
            )}
          </div>

          {/* Trust Row with Font Awesome Icons */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-zinc-200 text-center">
            <div className="flex flex-col items-center gap-1.5 text-[11px] font-medium text-zinc-700">
              <FontAwesomeIcon icon={faShieldHalved} className="w-5 h-5 text-[#CD9C1D]" />
              <span>Verified Print</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-[11px] font-medium text-zinc-700">
              <FontAwesomeIcon icon={faTruckFast} className="w-5 h-5 text-[#CD9C1D]" />
              <span>{DELIVERY_LABEL}</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-[11px] font-medium text-zinc-700">
              <FontAwesomeIcon icon={faRotateLeft} className="w-5 h-5 text-[#CD9C1D]" />
              <span>7-Day Replacement</span>
            </div>
          </div>
        </div>
      </div>

      {/* General Recommended Books */}
      {relatedBooks.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-zinc-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-[family-name:var(--font-inter)] font-bold text-zinc-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-zinc-700" />
              <span>Recommended Books</span>
            </h2>
            <Link
              href="/catalogue"
              className="text-xs font-bold text-zinc-700 hover:text-zinc-900 underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
            {relatedBooks.map((item) => (
              <BookCard key={item.id} book={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function BookDetailContent({
  initialId,
  initialBook,
}: {
  initialId?: string;
  initialBook?: Book | null;
}) {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || initialId || "bk-001";
  const { findBook, registerBooks } = useStore();
  const [book, setBook] = useState<Book | null>(
    () =>
      (initialBook && initialBook.id === id ? initialBook : null) ||
      findBook(id) ||
      BOOKS.find((b) => b.id === id) ||
      null
  );
  const [loading, setLoading] = useState(!book);

  useEffect(() => {
    let active = true;
    fetch(`/api/books/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        if (d?.book) {
          const mapped = bookDocumentToBook(d.book as BookDocument);
          registerBooks([mapped]);
          setBook(mapped);
        } else if (!book) {
          setBook(BOOKS[0]);
        }
      })
      .catch(() => {
        if (active && !book) setBook(BOOKS[0]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, registerBooks, book]);

  if (loading || !book) {
    return <div className="text-center py-20 text-zinc-500">Loading book details...</div>;
  }

  return <BookDetailInner key={book.id} book={book} />;
}

export default function BookDetailClient({
  initialId,
  initialBook,
}: {
  initialId?: string;
  initialBook?: Book | null;
}) {
  return (
    <Suspense
      fallback={<div className="text-center py-20 text-zinc-500">Loading book details...</div>}
    >
      <BookDetailContent initialId={initialId} initialBook={initialBook} />
    </Suspense>
  );
}
