"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { MapPin, Phone, Mail, Truck, ShieldCheck } from "lucide-react";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";
import { StoreSettingsDocument } from "@/lib/types";

export default function ContactPage() {
  const [settings, setSettings] = useState<StoreSettingsDocument>(DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Assalamu Alaikum! I have a question regarding ${settings.businessName}.`
  )}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#CD9C1D]">Get in Touch</p>
        <h1 className="text-3xl font-black text-zinc-950">Contact Us</h1>
        <p className="text-sm text-zinc-600">
          Have a question about a book edition, bulk order, or India Post delivery? Reach us
          directly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#F6F3EB] border border-[#E7DFC8] rounded-[3px] p-6 space-y-4">
          <h2 className="text-base font-bold text-zinc-950">{settings.businessName}</h2>
          <div className="space-y-3 text-xs text-zinc-700">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#CD9C1D] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#CD9C1D] shrink-0" />
              <span>{settings.contactPhone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#CD9C1D] shrink-0" />
              <span>{settings.contactEmail}</span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com/alif_bookstore1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram (@alif_bookstore1)"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/instagram.png"
                  alt="Instagram"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
              <a
                href="https://www.facebook.com/share/1Bd5kxAAeB/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Page 1"
                title="Facebook"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/facebook.png"
                  alt="Facebook"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
              <a
                href="https://www.facebook.com/share/1EB74rsCof/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Page 2"
                title="Facebook (Page 2)"
                className="w-9 h-9 inline-flex items-center justify-center hover:scale-105 transition"
              >
                <Image
                  src="/icons/facebook.png"
                  alt="Facebook"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
              </a>
            </div>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-[5px] bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
          >
            <Image
              src="/icons/whatsapp.png"
              alt="WhatsApp"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        <div className="bg-white border border-[#E7DFC8] rounded-[3px] p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-zinc-950 font-bold text-sm">
              <Truck className="w-4 h-4 text-[#CD9C1D]" />
              <h2>Shipping Policy</h2>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">{settings.shippingPolicy}</p>
          </div>
          <div className="space-y-2 pt-3 border-t border-[#E7DFC8]">
            <div className="flex items-center gap-2 text-zinc-950 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-[#CD9C1D]" />
              <h2>Return &amp; Refund Policy</h2>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">{settings.returnPolicy}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
