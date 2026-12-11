# SS Residency Holiday Homes — Website & Owner Dashboard

Premium hospitality website for **SS Residency Holiday Homes, Kadapra, Thiruvalla, Kerala**.
Designed & Developed by **Ayush Kumar**.

**Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS + custom design CSS · Framer Motion · Lenis · Lucide · MongoDB/Mongoose · JWT (jose) + bcrypt · Zod · Cloudinary (optional)

---

## Features

**Public site (premium design — see `design-preview/index.html` for a standalone copy):** split-curtain loader with the SS logo, sticky ivory header with animated full-screen mobile menu, cinematic hero ("A little closer to home.") with crossfading Ken-Burns slides, progress bar and parallax, floating booking card (date validation → database + WhatsApp), marquee band, "Stay a little slower" about section with mask-reveal images, pillars strip, alternating stay cards with a slide-in details drawer, amenity tiles, parallax interlude, bento gallery with filters + swipe/zoom lightbox, Explore Kerala banner + cards, contact section with Google Map + validated enquiry form, footer with developer credit, WhatsApp pulse button, back-to-top progress ring, mobile bottom bar (Call · WhatsApp · Book Stay), gold cursor + magnetic buttons on desktop, scroll progress bar. All motion respects `prefers-reduced-motion`.

**Extras:**
- **Dark mode** toggle (remembers choice, no flash on load) · **EN / हिंदी / മലയാളം** language switch (`src/config/i18n.ts` — get Hindi/Malayalam reviewed by a native speaker before launch)
- Letter-by-letter heading reveals, scroll-linked image zoom, gallery section that shifts to deep green as you scroll, **Day ⇄ Evening** drag-compare slider (pass a real evening photo to `<DayEvening evening="/images/evening.webp" />` to switch off the simulated look)
- **Announcement banner** (festive/seasonal) editable in Admin → Settings
- **PWA**: installable app (manifest + `public/sw.js` offline cache + `/offline` page, gentle install prompt). The service worker registers in production builds only
- **Owner WhatsApp alert** on every new enquiry — WhatsApp Cloud API, CallMeBot or any webhook (`src/lib/notify.ts`, see `.env.example`)
- **SEO landing pages** at `/stay/<slug>` (homestay in Thiruvalla, holiday homes in Kadapra, family stay, guest accommodation) with FAQ + breadcrumb structured data, listed in the sitemap & footer — edit in `src/config/landing.ts`

**Accounts & login (one login for everyone):** the **Login** button in the header opens `/login`.
- **Guests** sign up with name, email (Gmail or any), phone and password. **Booking requires login** — if a guest fills the booking form first, their dates are saved, they log in, and come straight back to finish. Guests see their enquiries and status at **/account (My Bookings)**.
- **Owner** logs in on the same page with the owner email + password and is taken to **/admin**. The first owner login creates the account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (stored bcrypt-hashed).
- Separate, httpOnly session cookies for guests (`ssr_user`, 30 days) and owner (`ssr_admin`, 8 h); guest tokens can never open the admin.

**Owner dashboard (`/admin`):** secure login, enquiry inbox with status + notes, enquiry statistics (30-day chart), accommodation CRUD (prices, capacity, amenities, photo upload, publish/verify flags), gallery upload/delete, verified review management, contact details / map / social / amenities / homepage text.

**SEO:** per-page titles & descriptions, Open Graph, `sitemap.xml`, `robots.txt`, `manifest`, LodgingBusiness JSON-LD (only verified fields), semantic HTML, alt text, AVIF/WebP via `next/image`, lazy loading, `next/font`.

---

## Honesty rules built into the code

| Rule | How it's enforced |
|---|---|
| No fake prices | `price: null` → shows **"Contact for Pricing"** |
| No unverified rooms/amenities in production | `NEXT_PUBLIC_DEMO_MODE=false` hides anything not marked verified/confirmed |
| No fake reviews | Review list starts empty; testimonials section is hidden until a real review is published |
| Stock photos never presented as the property | Every stock image shows a **"Representative image"** tag |
| No fake availability | Widget sends an *enquiry*; copy states it is not a confirmed reservation |
| No invented distances | Explore Kerala uses general descriptions only |

**Before going live, confirm with the owner:** phone, WhatsApp, email, exact Google Maps location, room categories & capacities, amenities, prices, policy text, social links, real photographs.

---

## Setup

Requirements: Node.js 18.18+ (20 LTS recommended), a MongoDB Atlas cluster (free tier is fine).

```bash
npm install
cp .env.example .env.local      # fill in the values
npm run seed                    # creates the admin user + demo rooms
npm run dev                     # http://localhost:3000
```

Admin: http://localhost:3000/admin — log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`.
After seeding you can remove `ADMIN_PASSWORD` from the env file; it is stored only as a bcrypt hash.

> The public site works even **without MongoDB** (uses `src/config/site.ts`, and enquiries go through WhatsApp) — handy for a quick client demo.

### Logo
The official logo lives in `public/images/logo-*.png|webp` and `src/app/icon.png`, `apple-icon.png`, `favicon.ico`. It's rendered everywhere through the `Monogram` component in `src/components/ui/Logo.tsx`. To change it, replace those files.

### Images
All images live in `public/images/` and are mapped in `src/config/images.ts`. The current ones are **representative** (labelled on the site). To upgrade them, generate images using **`IMAGE_PROMPTS.md`** (or use the owner's real photos) and save them with the **same file names** — nothing else needs to change. Real property photos can also be uploaded via **Admin → Gallery / Accommodation**.

### Editing content
- Quick edits without a database: `src/config/site.ts`
- With a database: everything from **/admin**

---

## Project structure

```
src/
  app/
    (site)/            public pages: home, about, accommodation/[slug], gallery, explore-kerala, contact, policies
    admin/login        login page
    admin/(panel)/     protected dashboard pages
    api/enquiries      public enquiry endpoint (validated, rate-limited, honeypot)
    api/auth/*         login / logout
    api/admin/*        protected CRUD + stats + uploads
    sitemap.ts robots.ts manifest.ts layout.tsx
  components/{home,layout,ui,admin}
  config/              site.ts (business info, demo content), images.ts
  lib/                 db, models, auth, validation, data, upload, whatsapp, rate-limit
  middleware.ts        edge guard for /admin and /api/admin
scripts/               seed.mjs, download-images.mjs
```

---

## What changed on 11 Dec 2026

Checked against everything promised to the owner on 2 Dec (stay first, background video, manual service requests, quotations, invoices from quotations, statements, payments with outstanding balance, guest records, content and gallery manager). All of it is in the code; these fixes were made:

- **Type checking works again.** Mongoose's schema type inference made `tsc` run out of memory (even with 12 GB), so the build had type checks switched off. Models are now loosely typed (`src/lib/models/index.ts`), `npm run typecheck` finishes in under a minute with **0 errors**, and `next build` type-checks again (`ignoreBuildErrors: false`). The handful of real type errors this uncovered were fixed.
- **Homepage video:** a default video can be set with `NEXT_PUBLIC_HERO_VIDEO`, plus a lighter phone cut with `NEXT_PUBLIC_HERO_VIDEO_MOBILE` (see `public/videos/README.md`). Slow connections, data saver and reduced-motion keep the photo slides. The owner can still upload a video from Admin → Settings, which overrides the default.

### Quick test checklist (after `npm run seed`)
1. `/admin` → Enquiries → **Services** tab → **Add** a phone/WhatsApp request.
2. Open it → **Make quotation** → save → **Convert to Invoice**.
3. On the invoice → **Record payment** for part of the total → status turns *partial* and the balance shows.
4. Billing → **Statement** → pick the guest and a date range → **Print / Save PDF**.
5. Guests → add a guest with ID; Gallery → upload a photo; Settings → change homepage text.

## Security
- Passwords hashed with bcrypt (12 rounds); no credentials in frontend code
- JWT in an `httpOnly`, `secure`, `sameSite=strict` cookie (8h)
- Middleware guards `/admin/*` and `/api/admin/*`; **every admin API re-checks the session server-side**
- Zod validation on all inputs, ObjectId checks, upload type/size limits
- Login + enquiry rate limiting (in-memory — use Upstash/Redis if you scale to multiple instances)
- Security headers in `next.config.mjs`

## Deployment

**Vercel (recommended)**
1. Push to GitHub → Import in Vercel
2. Add all env variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to the real domain, `NEXT_PUBLIC_DEMO_MODE=false` once content is verified)
3. Configure **Cloudinary** — Vercel's filesystem is read-only, so local uploads won't persist
4. MongoDB Atlas → Network Access → allow `0.0.0.0/0` (or Vercel IPs)
5. Run `npm run seed` once from your machine against the production DB

**VPS (Hostinger / DigitalOcean)**
```bash
npm ci && npm run build
pm2 start npm --name ss-residency -- start
```
Put Nginx in front with HTTPS (Certbot). Local uploads work here.

**After launch:** submit `https://yourdomain/sitemap.xml` in Google Search Console and create/claim the Google Business Profile for "SS Residency Holiday Homes, Thiruvalla".

## Payments
Not included by design — add Razorpay later once the owner approves a booking/payment workflow.

---
Designed & Developed by Ayush Kumar
