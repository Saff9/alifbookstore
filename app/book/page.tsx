import type { Metadata } from "next";
import { BOOKS, Book } from "@/lib/books";
import { buildBookJsonLd, buildBookMetadata } from "@/lib/seo";
import { bookDocumentToBook } from "@/lib/store-helpers";
import { mapBookRow } from "@/lib/services/supabase-mappers";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import BookDetailClient from "@/components/BookDetailClient";

async function resolveBookById(id: string): Promise<Book | null> {
  if (isSupabaseAdminConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data } = await supabase
        .from("books")
        .select("*")
        .eq("id", id)
        .eq("active", true)
        .maybeSingle();

      if (data) {
        return bookDocumentToBook(mapBookRow(data));
      }
    } catch {
      // Fallback to static catalog
    }
  }

  return BOOKS.find((b) => b.id === id) || BOOKS[0] || null;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}): Promise<Metadata> {
  const { id } = await searchParams;
  const book = await resolveBookById(id || "bk-001");
  if (!book) {
    return {
      title: "Book Details",
      alternates: { canonical: "/catalogue" },
    };
  }
  return buildBookMetadata(book);
}

export default async function BookDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const targetId = id || "bk-001";
  const book = await resolveBookById(targetId);
  const jsonLd = book ? buildBookJsonLd(book) : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <BookDetailClient initialId={targetId} initialBook={book} />
    </>
  );
}
