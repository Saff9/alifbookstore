import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Inter } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import SiteShell from "@/components/SiteShell";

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
  title: "Alif Bookstore | Classical & Contemporary Islamic Books",
  description:
    "Authentic Islamic books in Roman, Urdu, and English from Achabal, Anantnag, carefully packed and delivered across India.",
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Alif Bookstore | Classical & Contemporary Islamic Books",
    description:
      "Authentic Islamic books in Roman, Urdu, and English from Achabal, Anantnag, carefully packed and delivered across India.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfair.variable} ${inter.variable}`}>
      <body className="antialiased">
        <StoreProvider>
          <SiteShell>{children}</SiteShell>
        </StoreProvider>
      </body>
    </html>
  );
}
