import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Alif Bookstore in Achabal, Anantnag, Jammu & Kashmir for book availability, bulk orders, and India Post delivery support.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
