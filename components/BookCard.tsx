"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Star } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import { Book, formatINR } from "@/lib/books";
import { useStore } from "@/components/StoreProvider";
import BookCover from "@/components/BookCover";

export default function BookCard({ book }: { book: Book }) {
  const router = useRouter();
  const { addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(book.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuyNow = () => {
    router.push(`/checkout?direct=${encodeURIComponent(book.id)}&qty=1`);
  };

  return (
    <article className="h-full w-full bg-white border border-[#E7DFC8] rounded-[3px] overflow-hidden flex flex-col justify-between hover:border-[#CD9C1D] hover:shadow-md transition-all duration-300 ease-out group">
      {/* Top Media Block: Square, full-bleed */}
      <div className="relative aspect-square w-full overflow-hidden bg-white shrink-0">
        <Link href={`/book?id=${book.id}`} className="block w-full h-full">
          <BookCover
            title={book.title}
            author={book.author}
            coverUrl={book.coverImage}
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            className="object-cover group-hover:scale-[1.04] transition-transform duration-300 ease-out"
          />
        </Link>

        {book.discount > 0 && (
          <span className="absolute top-0 left-0 px-2.5 py-1 bg-[#CD9C1D] text-zinc-950 text-[10px] font-bold uppercase tracking-wider rounded-none tabular-nums">
            {book.discount}% OFF
          </span>
        )}
      </div>

      {/* Bottom Color-Blocked Content with generous breathing room & uniform sizing */}
      <div className="bg-[#F6F3EB] border-t border-[#E7DFC8] p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link href={`/book?id=${book.id}`} className="block flex-1 min-w-0">
              <h3 className="font-bold text-zinc-900 text-xs sm:text-sm line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem] leading-snug group-hover:underline decoration-zinc-400 underline-offset-2">
                {book.title}
              </h3>
            </Link>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-zinc-800 shrink-0 tabular-nums pt-0.5">
              <Star className="w-3 h-3 fill-[#CD9C1D] text-[#CD9C1D]" />
              {book.rating.toFixed(1)}
            </span>
          </div>

          <p className="text-[11px] sm:text-xs text-zinc-500 line-clamp-1">{book.author}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm sm:text-base font-black text-zinc-900 tabular-nums">
              {formatINR(book.price)}
            </span>
            {book.mrp > book.price && (
              <span className="text-[11px] sm:text-xs text-zinc-400 line-through tabular-nums">
                {formatINR(book.mrp)}
              </span>
            )}
            {book.mrp > book.price && (
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 ml-auto tabular-nums">
                Save {formatINR(book.mrp - book.price)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className={`h-10 w-full px-2 rounded-[5px] border text-[11px] sm:text-xs font-bold transition-all duration-200 ease-out flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0 active:scale-[0.98] ${
                justAdded
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                  : "border-zinc-900 bg-white text-zinc-900 hover:bg-zinc-900 hover:text-white hover:-translate-y-0.5 hover:shadow-md"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faCartShopping} className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="h-10 w-full px-2 rounded-[5px] bg-[#CD9C1D] hover:bg-[#b88a16] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(205,156,29,0.35)] active:translate-y-0 active:scale-[0.98] text-[11px] sm:text-xs font-bold text-zinc-950 transition-all duration-200 ease-out flex items-center justify-center cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
