"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";
import { BOOKS, Book } from "@/lib/books";
import { bookDocumentToBook } from "@/lib/store-helpers";
import { BookDocument } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import HorizontalBookShelf from "@/components/HorizontalBookShelf";

interface HeroSlide {
  bookId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    bookId: "bk-001",
    eyebrow: "Featured 2-Book Bundle",
    title: "Disciplining The Soul & Stories From The Quran",
    subtitle:
      "Classic heart purification by Ibn al-Jawzi paired with Imam Ibn Kathir's timeless Qur'anic narratives.",
    priceLabel: "Combo @ ₹350 (MRP ₹550)",
    image: "/assets/aistudio/IMG-20261204-WA0030_2dc95768.jpg",
  },
  {
    bookId: "bk-002",
    eyebrow: "Reader Favorite · Tafsir & Reflection",
    title: "Beyond Recitation: When the Qur'an Becomes Guidance",
    subtitle:
      "Surah background, thematic explanations, and structured reflection spaces for everyday clarity.",
    priceLabel: "Hardcover @ ₹610",
    image: "/assets/aistudio/IMG-20261201-WA0013_b18c2007.jpg",
  },
  {
    bookId: "bk-003",
    eyebrow: "Revised Second Edition",
    title: "The Disease and the Cure (Ad-Da' wad-Dawa')",
    subtitle:
      "Imam Ibn al-Qayyim's enduring masterpiece on spiritual healing, sincerity, and renewal of faith.",
    priceLabel: "Gold-Foil Hardcover @ ₹680",
    image: "/assets/aistudio/IMG-20261202-WA0000_008981e0.jpg",
  },
  {
    bookId: "bk-021",
    eyebrow: "Urdu Bestseller 2-Book Set",
    title: "Jab Zindagi Shuru Hogi & Qasam Us Waqt Ki",
    subtitle:
      "Acclaimed contemporary Urdu works delivered across India with protective double wrapping.",
    priceLabel: "2-Book Set @ ₹650",
    image: "/assets/aistudio/IMG-20261204-WA0005_603df754.jpg",
  },
];

export default function HomePage() {
  const { registerBooks } = useStore();
  const [heroIndex, setHeroIndex] = useState(0);
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(BOOKS);

  useEffect(() => {
    fetch("/api/books?limit=50")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items?.length) {
          const mapped = (d.items as BookDocument[]).map(bookDocumentToBook);
          registerBooks(mapped);
          setCatalogBooks(mapped);
        }
      })
      .catch(() => {});
  }, [registerBooks]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];

  const featuredBooks = useMemo(() => {
    const list = catalogBooks.filter((b) => b.featured);
    return list.length > 0 ? list : catalogBooks.slice(0, 12);
  }, [catalogBooks]);

  const popularBooks = useMemo(() => {
    const list = catalogBooks.filter((b) => b.bestseller || b.rating >= 4.9);
    return list.length > 0 ? list : catalogBooks.slice(0, 12);
  }, [catalogBooks]);

  return (
    <div className="space-y-10 sm:space-y-12 pb-6">
      {/* Hero Carousel */}
      <section className="bg-zinc-950 text-white border-b-2 border-[#CD9C1D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.bookId + "-copy"}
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
                      key={slide.bookId}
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
                href={`/book?id=${currentSlide.bookId}`}
                className="block relative w-full aspect-[4/3] sm:aspect-[5/4] lg:aspect-square min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden bg-zinc-950"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.image}
                    initial={{ opacity: 0.35, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={currentSlide.image}
                      alt={currentSlide.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 95vw, 50vw"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {/* Edge gradient blend to seamlessly hide borders into bg-zinc-950 */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-transparent to-zinc-950/60 pointer-events-none"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-zinc-950/60 pointer-events-none"
                    />
                  </motion.div>
                </AnimatePresence>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Auto-Translating Horizontal Marquee Strip */}
      <section className="bg-[#F6F3EB] border-b border-[#E7DFC8] py-5 overflow-hidden">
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
    </div>
  );
}
