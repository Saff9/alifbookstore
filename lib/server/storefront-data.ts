import { BOOKS, CATEGORIES, Book } from "@/lib/books";
import { bookDocumentToBook } from "@/lib/store-helpers";
import { mapBookRow, mapCategoryRow } from "@/lib/services/supabase-mappers";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export async function getActiveStorefrontBooks(): Promise<Book[]> {
  if (isSupabaseAdminConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .eq("active", true)
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(100);

      if (!error && data) {
        return data.map(mapBookRow).map(bookDocumentToBook);
      }
    } catch {
      // Fallback to static catalog if database is unreachable
    }
  }

  return BOOKS;
}

export async function getActiveStorefrontCategories(): Promise<string[]> {
  if (isSupabaseAdminConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map(mapCategoryRow).map((c) => c.name);
      }
    } catch {
      // Fallback to static categories
    }
  }

  return CATEGORIES.map((c) => c.name);
}
