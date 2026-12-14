import type { Metadata } from "next";
import CatalogueClient from "@/components/CatalogueClient";
import { matchesBookSearchQuery } from "@/lib/store-helpers";
import {
  getActiveStorefrontBooks,
  getActiveStorefrontCategories,
} from "@/lib/server/storefront-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; cat?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const category = params.category || params.cat;
  const q = params.q?.trim();

  if (category && category !== "All") {
    return {
      title: `${category} Islamic Books`,
      description: `Shop authentic ${category} Islamic books in Roman, Urdu, and English at Alif Bookstore with All India Delivery.`,
      alternates: {
        canonical: `/catalogue?category=${encodeURIComponent(category)}`,
      },
    };
  }

  if (q) {
    return {
      title: `Search "${q}" in Book Catalogue`,
      description: `Browse Islamic books matching "${q}" at Alif Bookstore.`,
      alternates: { canonical: "/catalogue" },
    };
  }

  return {
    title: "Book Catalogue",
    description:
      "Browse authentic Islamic books in Roman, Urdu, and English at Alif Bookstore. Tafsir, Hadith, Seerah, Fiqh, and everyday guidance delivered across India.",
    alternates: { canonical: "/catalogue" },
  };
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; cat?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCat = params.category || params.cat || "All";
  const q = params.q?.trim().toLowerCase() || "";

  const [allBooks, categories] = await Promise.all([
    getActiveStorefrontBooks(),
    getActiveStorefrontCategories(),
  ]);

  let filtered = allBooks;
  if (activeCat && activeCat !== "All") {
    filtered = filtered.filter((b) => b.category.toLowerCase() === activeCat.toLowerCase());
  }
  if (q) {
    filtered = filtered.filter((b) => matchesBookSearchQuery(b, q));
  }

  const limit = 20;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const initialBooks = filtered.slice(0, limit);

  return (
    <CatalogueClient
      initialBooks={initialBooks}
      initialTotal={total}
      initialTotalPages={totalPages}
      categories={categories}
    />
  );
}
