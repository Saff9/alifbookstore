"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Book } from "@/lib/books";
import BookCard from "@/components/BookCard";

interface HorizontalBookShelfProps {
  title: string;
  books: Book[];
  intervalMs?: number;
}

export default function HorizontalBookShelf({
  title,
  books,
  intervalMs = 3800,
}: HorizontalBookShelfProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Number of books shown per viewport: 4 on desktop (lg), 2 on mobile/tablet
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(2);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(3);
      } else {
        setVisibleCount(4);
      }
    };
    updateCount();
    window.addEventListener("resize", updateCount);
    return () => window.removeEventListener("resize", updateCount);
  }, []);

  const maxIndex = Math.max(0, books.length - visibleCount);

  useEffect(() => {
    if (paused || maxIndex === 0) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [paused, maxIndex, intervalMs]);

  const handlePrev = () => {
    setIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  if (books.length === 0) return null;

  const safeIndex = Math.min(index, maxIndex);
  const translatePercent = (safeIndex * 100) / visibleCount;

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">{title}</h2>
        <div className="flex items-center gap-2">
          {maxIndex > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={`Previous ${title}`}
                className="w-8 h-8 rounded-full border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center text-zinc-700 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={`Next ${title}`}
                className="w-8 h-8 rounded-full border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center text-zinc-700 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <Link
            href="/catalogue"
            className="text-xs font-bold text-zinc-700 hover:text-zinc-900 underline underline-offset-2 ml-1"
          >
            View All
          </Link>
        </div>
      </div>

      {/* Smooth Flipkart/Amazon-style 4-card carousel viewport */}
      <div className="overflow-hidden">
        <div
          className="flex items-stretch transition-transform duration-700 ease-in-out -mx-2.5"
          style={{
            transform: `translate3d(-${translatePercent}%, 0, 0)`,
          }}
        >
          {books.map((book) => (
            <div
              key={book.id}
              className="px-2.5 shrink-0 flex"
              style={{ width: `${100 / visibleCount}%` }}
            >
              <BookCard book={book} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
