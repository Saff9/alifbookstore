# Alif Bookstore

Online Islamic bookstore based in Achabal, Anantnag, Jammu & Kashmir (`https://alifbookstore.in`), offering authentic books in Roman, Urdu, and English with India Post delivery across India.

## Tech Stack

- **Framework:** Next.js 15 (App Router, SSR & ISR), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth)
- **Media Storage:** Cloudinary (automatic AVIF/WebP optimization)

## Key Features

- **Storefront:** Hero carousel, Featured / Popular Picks / Bestsellers shelves, dynamic `<BookCover />` fallback covers when no image is uploaded, `/catalogue` multi-word search & category filters, and `/book` detail pages.
- **Cart & Buy Now Checkout:** Independent Cart and Buy Now flows with a 2-step Guest Checkout displaying the store UPI QR code, copyable UPI ID, and direct WhatsApp order submission.
- **SEO & Performance:** Dynamic `/sitemap.xml` and `/robots.txt`, `BookStore` local business schema, `Product`/`Book` JSON-LD rich snippets, canonical URLs pointed to `https://alifbookstore.in`, HTTP compression, and AVIF/WebP image delivery.
- **Admin CMS (`/admin`):** Protected by Supabase Auth (`ADMIN_BOOTSTRAP_EMAILS` and `public.admins`) with Overview, Books & Stock (paginated at 20 per page, 15 books/day creation limit, Cloudinary cleanup on delete), and Store Settings.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env.local` (or `.env`) and fill in your Supabase, Cloudinary, `ADMIN_BOOTSTRAP_EMAILS`, `NEXT_PUBLIC_SITE_URL`, and `CRON_SECRET` values.

3. Initialize the database:
   - Run `supabase/schema.sql` in the Supabase SQL Editor to create tables, indexes, RLS policies, and RPC functions.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Build & Type Check

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
$env:NODE_ENV="production"; .\node_modules\.bin\next.cmd build
```

## Key Routes

- `/` : Storefront home, hero carousel, and book shelves
- `/catalogue` : Search and category filtering
- `/book?id=<id>` : Book detail page with Cart and Buy Now actions
- `/cart` : Shopping cart
- `/checkout` : Shipping details, UPI QR payment, and WhatsApp order dispatch
- `/about` & `/contact` : Store information and customer support
- `/admin` : Admin dashboard (Overview, Books & Stock, Settings)
