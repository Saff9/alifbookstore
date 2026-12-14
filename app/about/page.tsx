import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ShieldCheck, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Alif Bookstore in Achabal, Anantnag, delivering authentic Islamic books in Roman, Urdu, and English across India.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#CD9C1D]">
          Our Heritage &amp; Mission
        </p>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950">
          Alif Bookstore
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          Based in Achabal, Anantnag, Alif Bookstore brings authentic Islamic books in Roman, Urdu,
          and English to readers and families across India, connecting hearts with classical and
          contemporary scholarship.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#F6F3EB] border border-[#E7DFC8] rounded-[3px] p-5 space-y-2.5">
          <BookOpen className="w-6 h-6 text-[#CD9C1D]" />
          <h2 className="text-sm font-bold text-zinc-950">Roman, Urdu &amp; English</h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Carefully selected titles in Tafsir, Hadith, Seerah, Fiqh, and everyday Islamic
            guidance in Roman Urdu, Urdu, and English.
          </p>
        </div>
        <div className="bg-[#F6F3EB] border border-[#E7DFC8] rounded-[3px] p-5 space-y-2.5">
          <Truck className="w-6 h-6 text-[#CD9C1D]" />
          <h2 className="text-sm font-bold text-zinc-950">All India Delivery</h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Carefully packed protective dispatch via India Post Registered Parcel and Speed Post to
            every PIN code across India.
          </p>
        </div>
        <div className="bg-[#F6F3EB] border border-[#E7DFC8] rounded-[3px] p-5 space-y-2.5">
          <ShieldCheck className="w-6 h-6 text-[#CD9C1D]" />
          <h2 className="text-sm font-bold text-zinc-950">Personal Service</h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Direct WhatsApp support from order confirmation and manual UPI verification through
            India Post tracking updates.
          </p>
        </div>
      </div>

      <div className="bg-zinc-950 text-white border-t-2 border-[#CD9C1D] rounded-[3px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Explore Our Complete Catalogue</h2>
          <p className="text-xs text-zinc-300">
            Browse authentic Islamic books in Roman, Urdu, and English.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/catalogue"
            className="h-11 px-5 rounded-[5px] bg-[#CD9C1D] text-zinc-950 text-xs font-bold hover:bg-[#b88a16] transition inline-flex items-center justify-center"
          >
            View Catalogue
          </Link>
          <Link
            href="/contact"
            className="h-11 px-5 rounded-[5px] border border-zinc-700 text-white text-xs font-semibold hover:bg-zinc-800 transition inline-flex items-center justify-center"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
