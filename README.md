# Alif Bookstore

Online bookstore based in Achabal, Anantnag, Jammu & Kashmir, offering authentic Islamic books in Roman, Urdu, and English with tracked India Post delivery across India.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth + Atomic RPCs)
- **Media Storage:** Cloudinary

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env.local` and fill in your Supabase, Cloudinary, and `CRON_SECRET` values.

3. Initialize the database:
   - Run `supabase/schema.sql` in the Supabase SQL Editor to create tables, indexes, and atomic order/inventory RPC functions.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Verification & Build

- Type check:
  ```powershell
  .\node_modules\.bin\tsc.cmd --noEmit
  ```
- Production build (Windows PowerShell):
  ```powershell
  $env:NODE_ENV="production"; .\node_modules\.bin\next.cmd build
  ```

## Key Routes

- `/` — Storefront home, hero carousel, and book shelves
- `/catalogue` — Search and category filtering
- `/book?id=<id>` — Book detail page with Cart and Buy Now actions
- `/cart` — Shopping cart
- `/checkout` — Shipping details and manual UPI QR payment flow
- `/order-confirmation/[orderNumber]` — Order status and WhatsApp confirmation
- `/admin` — Store management dashboard (books, categories, orders, inventory, tracking, settings)
