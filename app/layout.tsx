import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Inter } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import SiteShell from "@/components/SiteShell";
import {
  SITE_URL,
  STORE_IDENTITY,
  STORE_KEYWORDS,
  buildOrganizationAndWebsiteJsonLd,
} from "@/lib/seo";

config.autoAddCss = false;

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Alif Bookstore | Islamic Books Online in Roman, Urdu & English",
    template: "%s | Alif Bookstore",
  },
  description:
    "Buy authentic Islamic books online at Alif Bookstore (alifbookstore.in). Explore Quran, Tafsir, Hadith, Seerah, Fiqh, Roman Urdu, Urdu, and English books delivered across India.",
  keywords: STORE_KEYWORDS,
  authors: [{ name: STORE_IDENTITY.ownerName }],
  creator: STORE_IDENTITY.name,
  publisher: STORE_IDENTITY.name,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: STORE_IDENTITY.name,
    title: "Alif Bookstore | Islamic Books Online in Roman, Urdu & English",
    description:
      "Buy authentic Islamic books online at Alif Bookstore (alifbookstore.in). Explore Quran, Tafsir, Hadith, Seerah, Fiqh, Roman Urdu, Urdu, and English books delivered across India.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alif Bookstore | Islamic Books Online in Roman, Urdu & English",
    description:
      "Buy authentic Islamic books online at Alif Bookstore (alifbookstore.in). Explore Quran, Tafsir, Hadith, Seerah, Fiqh, Roman Urdu, Urdu, and English books delivered across India.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = buildOrganizationAndWebsiteJsonLd();
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfair.variable} ${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://www.darussalam.co.in" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.darussalam.co.in" />
      </head>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <StoreProvider>
          <SiteShell>{children}</SiteShell>
        </StoreProvider>
      </body>
    </html>
  );
}
