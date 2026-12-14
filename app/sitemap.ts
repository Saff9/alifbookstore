import type { MetadataRoute } from "next";
import { BOOKS } from "@/lib/books";
import { SITE_URL } from "@/lib/seo";
import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/catalogue`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  if (isSupabaseAdminConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data: bookRows } = await supabase
        .from("books")
        .select("id, category, updated_at")
        .eq("active", true);

      if (bookRows && bookRows.length > 0) {
        const categories = Array.from(
          new Set(bookRows.map((b) => String(b.category || "").trim()).filter(Boolean))
        );

        const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
          url: `${SITE_URL}/catalogue?category=${encodeURIComponent(cat)}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.75,
        }));

        const bookRoutes: MetadataRoute.Sitemap = bookRows.map((b) => ({
          url: `${SITE_URL}/book?id=${encodeURIComponent(b.id)}`,
          lastModified: b.updated_at ? new Date(b.updated_at) : now,
          changeFrequency: "daily",
          priority: 0.85,
        }));

        return [...staticRoutes, ...categoryRoutes, ...bookRoutes];
      }
    } catch {
      // Fallback to static catalog if database is unreachable during build
    }
  }

  const fallbackBooks: MetadataRoute.Sitemap = BOOKS.map((b) => ({
    url: `${SITE_URL}/book?id=${encodeURIComponent(b.id)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...fallbackBooks];
}
