"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import BookCover from "@/components/BookCover";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";
import { Book } from "@/lib/books";
import { useStore } from "@/components/StoreProvider";
import HorizontalBookShelf from "@/components/HorizontalBookShelf";

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "Alif Bookstore · Achabal, Anantnag",
    title: "Seek Knowledge From the Cradle to the Grave",
    subtitle:
      "Authentic Islamic books in Roman, Urdu, and English, carefully packed and delivered across India.",
    priceLabel: "Roman · Urdu · English Editions",
    image:
      "https://www.darussalam.co.in/storage/thumbs/1200/item-images/5/BdDQc8HWDUokKWQv12zAjGVS9wVpgzILtAsJC63z.png.webp",
  },
  {
    id: "slide-2",
    eyebrow: "Timeless Wisdom",
    title: "A Good Book Is a Companion That Never Betrays",
    subtitle:
      "Explore Tafsir, Hadith, Seerah, and everyday Islamic guidance for readers and families.",
    priceLabel: "All India Delivery via India Post",
    image:
      "https://www.darussalam.co.in/storage/thumbs/1200/44/2tvOQoGC9NT3iykzuM13GZlOkuILuy-metaZW5qb3kteW91ci1saWZlLWRyLW11aGFtbWFkLWFsLWFyZWVmaS5wbmc=-.png.webp",
  },
  {
    id: "slide-3",
    eyebrow: "Healing & Reflection",
    title: "Read, Reflect, and Nourish the Heart",
    subtitle:
      "Classical scholarship and contemporary works curated for clarity, authenticity, and daily benefit.",
    priceLabel: "Tracked Delivery Across India",
    image:
      "https://www.darussalam.co.in/storage/thumbs/1200/50/GLLSRrjNWOyXJRdwyATHldfCrNr8ud-metaaGVhbGluZy13aXRoLW1lZGljaW5lLW9mLXByb3BoZXQtY29sb3VyLWVkaXRpb24ucG5n-.png.webp",
  },
  {
    id: "slide-4",
    eyebrow: "Curated Collection",
    title: "Light Upon Light Through Authentic Books",
    subtitle:
      "Order easily with secure protective packaging delivered to every PIN code across India.",
    priceLabel: "100% Authentic Editions",
    image:
      "https://www.darussalam.co.in/storage/thumbs/1200/item-images/419/DSE04013.jpg.webp",
  },
];

export default function HomeClient({ initialBooks }: { initialBooks: Book[] }) {
  const { registerBooks } = useStore();
  const [heroIndex, setHeroIndex] = useState(0);
  const catalogBooks = initialBooks;

  useEffect(() => {
    if (initialBooks.length > 0) {
      registerBooks(initialBooks);
    }
  }, [initialBooks, registerBooks]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];

  const featuredBooks = useMemo(
    () => catalogBooks.filter((b) => b.featured),
    [catalogBooks]
  );

  const popularBooks = useMemo(() => {
    const list = catalogBooks.filter((b) => b.newArrival || b.rating >= 4.8);
    return list.length > 0 ? list : catalogBooks.slice(0, 12);
  }, [catalogBooks]);

  const bestsellerBooks = useMemo(
    () => catalogBooks.filter((b) => b.bestseller),
    [catalogBooks]
  );

  return (
    <div className="space-y-10 sm:space-y-12 pb-6">
      {/* Hero Carousel */}
      <section aria-label="Featured Islamic Books" className="bg-zinc-950 text-white border-b-2 border-[#CD9C1D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id + "-copy"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-4"
                >
                  <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#CD9C1D]">
                    {currentSlide.eyebrow}
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-[family-name:var(--font-inter)] font-bold tracking-tight leading-[1.12] text-white">
                    {currentSlide.title}
                  </h1>
                  <p className="text-sm sm:text-base text-zinc-300 max-w-xl leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                  <div className="text-sm font-bold text-zinc-100 tabular-nums">
                    {currentSlide.priceLabel}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/catalogue"
                  className="h-11 min-w-[170px] px-6 rounded-[5px] bg-[#CD9C1D] text-zinc-950 hover:bg-[#b88a16] active:scale-[0.98] transition font-bold text-sm inline-flex items-center justify-center gap-2"
                >
                  <span>View Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="h-11 min-w-[170px] px-6 rounded-[5px] border border-zinc-700 text-zinc-100 hover:bg-zinc-800 transition font-semibold text-sm inline-flex items-center justify-center"
                >
                  Contact Us
                </Link>
              </div>

              {/* Carousel Controls */}
              <div className="flex items-center gap-4 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                    }
                    aria-label="Previous featured book"
                    className="w-9 h-9 rounded-full border border-zinc-700 bg-zinc-800/70 hover:bg-zinc-700 flex items-center justify-center text-white transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                    aria-label="Next featured book"
                    className="w-9 h-9 rounded-full border border-zinc-700 bg-zinc-800/70 hover:bg-zinc-700 flex items-center justify-center text-white transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === heroIndex ? "w-7 bg-white" : "w-2 bg-zinc-600 hover:bg-zinc-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Link
                href="/catalogue"
                className="block relative w-full aspect-[4/3] sm:aspect-[5/4] lg:aspect-square min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden rounded-[5px] bg-[radial-gradient(circle_at_center,rgba(205,156,29,0.22)_0%,rgba(24,24,27,0.75)_58%,rgba(9,9,11,1)_100%)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-8 rounded-full bg-[#CD9C1D]/15 blur-3xl pointer-events-none"
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.image}
                    initial={{ opacity: 0.35, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 p-3 sm:p-6"
                  >
                    <BookCover
                      title={currentSlide.title}
                      author="Alif Bookstore"
                      coverUrl={currentSlide.image}
                      priority
                      sizes="(max-width: 1024px) 95vw, 50vw"
                      className="object-contain drop-shadow-[0_22px_42px_rgba(0,0,0,0.8)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Auto-Translating Horizontal Marquee Strip */}
      <section aria-label="Store Highlights" className="bg-[#F6F3EB] border-b border-[#E7DFC8] py-5 overflow-hidden">
        <motion.div
          className="flex items-center gap-14 whitespace-nowrap w-max text-sm sm:text-base font-bold text-zinc-900"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, ease: "linear", duration: 22 }}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-14">
              <div className="flex items-center gap-3.5">
                <ShieldCheck className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.25] text-[#CD9C1D] shrink-0" />
                <span>100% Authentic Books</span>
              </div>
              <div className="flex items-center gap-3.5">
                <PackageCheck className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.25] text-[#CD9C1D] shrink-0" />
                <span>Secure Protective Packaging</span>
              </div>
              <div className="flex items-center gap-3.5">
                <Truck className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.25] text-[#CD9C1D] shrink-0" />
                <span>All India Delivery · Free ₹500+</span>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Featured Books Horizontal Auto-Scrolling Row */}
      <HorizontalBookShelf title="Featured" books={featuredBooks} intervalMs={3500} />

      {/* Popular Picks Horizontal Auto-Scrolling Row */}
      <HorizontalBookShelf title="Popular Picks" books={popularBooks} intervalMs={4200} />

      {/* Bestsellers Horizontal Auto-Scrolling Row */}
      <HorizontalBookShelf title="Bestsellers" books={bestsellerBooks} intervalMs={4800} />
    </div>
  );
}
