# Pillars of Fire Bible College International (PFBCI) Website

Official marketing, programmes catalogue, and online admissions portal for **Pillars of Fire Bible College International**, Egan Igando, Lagos, Nigeria.

## Tech Stack
- **React 19** + **TypeScript** (strict) + **Vite**
- **React Router** (`createBrowserRouter` + `RouterProvider`, lazy-loaded routes)
- **Tailwind CSS v4** with CSS custom properties (`src/styles/tokens.css`)
- **Poppins** self-hosted via `@fontsource/poppins`
- **Zod** validation + React 19 `useActionState` / `useFormStatus` posting to **Formspree**
- **Motion** (`motion/react`) respecting `prefers-reduced-motion`

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

### Scripts
- `npm run dev` – Start local Vite dev server on port 3000
- `npm run lint` – TypeScript strict type-checking (`tsc --noEmit`)
- `npm run build` – Generates `public/sitemap.xml` from `src/content/programs.ts` and builds `dist/`
- `npm run appwrite:setup` – Idempotently provisions the Appwrite database, tables, columns, and indexes

## Appwrite Backend

All onsite form submissions (applications, contact enquiries, payment confirmations, certificate requests, newsletter sign-ups), CRM contacts, analytics events, email logs, Privyr logs, and settings are persisted in [Appwrite](https://appwrite.io) TablesDB. Admin sign-in is verified against Appwrite Auth.

1. Create a project at Appwrite Cloud and add a server API key with TablesDB and Users scopes to `.env`:
   - `APPWRITE_ENDPOINT` (e.g. `https://fra.cloud.appwrite.io/v1`)
   - `APPWRITE_PROJECT_ID`
   - `APPWRITE_API_KEY` (server-side only — never prefix with `VITE_`)
   - `APPWRITE_DATABASE_ID` (e.g. `PFBCI`)
   - `APPWRITE_ADMIN_EMAIL` (email of the admin account)
   - `SESSION_SECRET` (random string used to sign admin session tokens)
2. Run `npm run appwrite:setup` to create the database, tables, columns, and indexes. Re-run it after pulling changes that add schema fields or indexes.
3. In Appwrite Console → **Auth → Users**, create a user with the email in `APPWRITE_ADMIN_EMAIL` and a strong password, and add the `admin` label (or sign in with an account whose email matches `APPWRITE_ADMIN_EMAIL`). Only users with the `admin` label or that email can access `/api/admin/*`.
4. Sign in at `/adminlogin` with that email and password.

## Formspree Configuration
Create five forms in your [Formspree](https://formspree.io) dashboard and add their URLs to `.env`:
- `VITE_FORMSPREE_APPLY` — Multi-step application (`/apply`)
- `VITE_FORMSPREE_CONTACT` — General enquiry (`/contact`)
- `VITE_FORMSPREE_PAYMENT` — Bank transfer confirmation (`/fees-and-payment`)
- `VITE_FORMSPREE_CERTIFICATE` — Affiliated certificate request (`/request-certificate`)
- `VITE_FORMSPREE_NEWSLETTER` — Footer admissions updates

In the Formspree dashboard for each form:
1. Enable spam filtering / reCAPTCHA.
2. Configure the auto-reply email to applicants/enquirers.
3. Set notification recipients to the PFBCI Admissions Office email.

## Content Editing Guide
All website copy is stored in typed modules under `src/content/`:
- `src/content/site.ts` — Identity, vision, mission, motto, CAC/ICAN details, Providus Bank account, contact info, admissions & online learning copy
- `src/content/programs.ts` — All 34 programmes, level metadata, durations, outcomes, and optional `tuitionNGN`
- `src/content/leadership.ts` — President's welcome address and leadership profiles
- `src/content/affiliations.ts` — Partner universities and official representations
- `src/content/faq.ts` — Categorised FAQ entries

Adding a programme to `PROGRAMS` in `src/content/programs.ts` automatically creates its `/programs/:slug` page and adds it to `public/sitemap.xml` on build.

## Deployment
- **Vercel:** Included `vercel.json` rewrites all routes to `/index.html`. Add `VITE_*` variables in Vercel Project Settings.
- **cPanel / Apache:** Upload the contents of `dist/` (which includes `public/.htaccess` and `sitemap.xml`) to `public_html/`.

## Credits

**Project orchestrated by Kelechi Nwachukwu**
Lead Developer — Netbiz Owerri

These credits are stored once in `SITE_CONFIG.credits` (`src/content/site.ts`) and rendered in the site footer.

