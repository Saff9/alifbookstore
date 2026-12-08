# AGENTS.md — Alif Bookstore Engineering & UI/UX Rulebook

You are working on **Alif Bookstore**, an e-commerce storefront and admin dashboard for an Islamic bookstore based in **Achabal, Anantnag, Jammu & Kashmir**, selling authentic Islamic books in **Roman, Urdu, and English** across India.

Read and follow every rule below before editing code or UI.

---

## 1. Visual Identity & UI/UX Standards

### Brand & Color System
- **Ink Black:** `#030303` / `#18181B` (headers, footer, primary dark surfaces, high-contrast text)
- **Calligraphy Gold:** `#CD9C1D` (primary CTAs, hover accents, active badges, underline decorations)
- **Warm Parchment:** `#F6F3EB` with `#E7DFC8` borders (feature strips, info cards, subtle warm surfaces)
- **Crisp White:** `#FEFEFE` (main canvas, product cards)
- **Typography:** `Plus Jakarta Sans`, `Playfair Display`, and `Inter` (loaded in `app/layout.tsx`)
- **Button Radius:** `5px` everywhere (`button, [role="button"] { border-radius: 5px !important; }` in `app/globals.css`). Never override with `rounded-full` pill buttons for primary actions.

### Storefront UX Invariants (Do Not Break)
- **Hero Carousel & Book Images:** Render book covers full-size (`object-cover`) without ugly boxed frames; hero carousel uses edge gradient blends into `bg-zinc-950` to hide image borders cleanly.
- **CTAs:**
  - Main hero/catalogue CTA is **"View Catalogue"** (gold `#CD9C1D`), never "Book Catalog".
  - **"Buy Now"** button is gold (`#CD9C1D`) like "View Catalogue".
- **Cart vs. Buy Now Separation:**
  - `Add to Cart` adds items to the persistent cart with their chosen quantities.
  - `Buy Now` is **strictly independent**: it sends the user directly to `/checkout` for **only** that selected book and quantity, without multiplying or merging with existing cart quantities.
- **Routing Matches Page Purpose:**
  - `/catalogue` (catalog & search/category filtering)
  - `/book?id=<id>` (book detail)
  - `/cart`, `/checkout`, `/order-confirmation/[orderNumber]`
  - `/about`, `/contact`
  - `/admin/*` (login, overview, books, categories, orders, inventory, tracking, settings)
- **Social & WhatsApp Rules:**
  - Social links are Instagram (`@alif_bookstore1`) and Facebook (`https://www.facebook.com/share/1Bd5kxAAeB/`). WhatsApp is strictly for customer support and order confirmation (floating button and checkout/order flow), never in the social media icon row.
- **Payment Icons:** Checkout and footer show UPI (`/icons/upi.svg`), Google Pay, PhonePe (`/icons/phonepe.svg`), and Bank Account Transfer.

---

## 2. Copywriting & Tone Rules

- **Voice:** Warm, authentic, clear, trustworthy Islamic bookstore tone. No marketing hype, no robotic phrasing.
- **Zero Unwanted Hyphens or Em-Dashes:**
  - Never use em-dashes (`—`) or unnecessary hyphens (`double-wrapped`, `Pan-India`, `India-Wide`) in user-facing copy, headings, or metadata.
  - Write clean natural phrases instead: *"All India Delivery"*, *"Secure Protective Packaging"*, *"Carefully packed protective dispatch"*, colons (`:`), pipes (`|`), or commas.
- **No AI Slop in Code:**
  - Do not write narrating comments (`// fetch books`, `// render button`). Only add comments where a non-obvious constraint or invariant needs explanation.
  - Keep functions small, single-purpose, and free of dead code or unused dependencies.

---

## 3. Backend, Database & Storage Architecture

- **Supabase Only (`@supabase/supabase-js`):**
  - Client auth/queries: `lib/supabase/client.ts`
  - Server admin client: `getSupabaseAdmin()` in `lib/supabase/admin.ts`
  - Admin route guard & audit logging: `requireSupabaseAdmin()`, `logSupabaseAdminActivity()` in `lib/supabase/auth-server.ts`
  - Row mappers: `lib/services/supabase-mappers.ts`
- **Cloudinary Only:**
  - Media uploads go through `lib/cloudinary/server.ts` and `app/api/admin/upload/route.ts`.
  - Only `res.cloudinary.com` is configured in `next.config.ts` `images.remotePatterns`.
- **No Firebase:**
  - Firebase has been completely removed. Never install `firebase`, `firebase-admin`, or add dual-provider abstractions.
- **Atomic Order & Inventory Mutations:**
  - All admin order transitions (`verify-payment`, `reject-payment`, `cancel`, `assign-tracking`, `dispatch`) must execute via Postgres RPCs (`supabase/schema.sql`) through `executeAdminOrderRpc` in `lib/server/admin-order-rpc.ts`. Never mutate stock, reservations, or tracking assignments with separate non-atomic queries.
- **Query Filtering:**
  - Push filters (`order_status`, `payment_status`, `status`, `active`, `category`) directly to Supabase queries before mapping rows in JS.

---

## 4. Repository & Git Rules

- **Workspace Structure:** Keep the project in the repository root (no nested project subfolders).
- **Never Commit Secrets or Binaries:**
  - `.gitignore` excludes `.env*` (except `.env.example`), `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `cloudflared.exe`, and `config.yml`.
  - Always verify `git ls-files` before pushing so local binaries and secrets never enter git history.
- **Git Remote:** `origin` is `https://github.com/Saff9/alifbookstore.git` (`main` branch).
