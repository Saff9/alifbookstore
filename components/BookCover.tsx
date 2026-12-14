"use client";

import React, { useState } from "react";
import Image from "next/image";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary/optimize";

interface BookCoverProps {
  title: string;
  author: string;
  coverUrl?: string | null;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

const FALLBACK_PALETTES = [
  { bg: "bg-[#18181B]", accent: "border-[#CD9C1D]/50", tag: "text-[#CD9C1D]" },
  { bg: "bg-[#064E3B]", accent: "border-[#CD9C1D]/45", tag: "text-[#F6F3EB]" },
  { bg: "bg-[#1E293B]", accent: "border-[#CD9C1D]/45", tag: "text-[#CD9C1D]" },
  { bg: "bg-[#4A1D24]", accent: "border-[#CD9C1D]/45", tag: "text-[#F6F3EB]" },
  { bg: "bg-[#3B2613]", accent: "border-[#CD9C1D]/50", tag: "text-[#CD9C1D]" },
  { bg: "bg-[#27272A]", accent: "border-[#CD9C1D]/45", tag: "text-[#CD9C1D]" },
];

function getPaletteIndex(title: string, author: string): number {
  const key = `${title}::${author}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % FALLBACK_PALETTES.length;
}

export default function BookCover({
  title,
  author,
  coverUrl,
  alt,
  className = "object-cover",
  sizes = "(max-width: 640px) 50vw, 25vw",
  priority = false,
}: BookCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const trimmedUrl = coverUrl?.trim() || "";
  const showFallback = !trimmedUrl || failedUrl === trimmedUrl;

  if (showFallback) {
    const palette = FALLBACK_PALETTES[getPaletteIndex(title, author)];
    return (
      <div
        className={`w-full h-full ${palette.bg} text-white p-3.5 sm:p-4 flex flex-col justify-between select-none relative overflow-hidden`}
      >
        <div className="absolute inset-y-0 left-0 w-2 bg-black/25 border-r border-white/10" />
        <div
          className={`w-full h-full border ${palette.accent} p-2.5 sm:p-3 flex flex-col justify-between`}
        >
          <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] ${palette.tag}`}>
            Alif Bookstore
          </span>
          <div className="my-auto py-2 space-y-1.5">
            <p className="font-serif font-bold text-xs sm:text-sm leading-snug line-clamp-4 text-white">
              {title}
            </p>
          </div>
          <p className="text-[10px] sm:text-xs text-zinc-300 font-medium truncate border-t border-white/15 pt-1.5">
            {author || "Islamic Literature"}
          </p>
        </div>
      </div>
    );
  }

  const optimizedUrl = optimizeCloudinaryUrl(trimmedUrl);

  return (
    <Image
      key={optimizedUrl}
      src={optimizedUrl}
      alt={alt || title}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(trimmedUrl)}
      className={className}
    />
  );
}
