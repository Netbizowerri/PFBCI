# Architecture & Design Decisions — PFBCI Website

## 1. Modern Web Guidance Installation
- Executed `npx --yes modern-web-guidance@latest install --yes` at project root prior to building UI components.
- Installed guidance skill into `./.agents/skills/modern-web-guidance/`.
- Applied core guidance across the codebase:
  - **Accessibility (`accessibility.md`)**: Single `<h1>` per page, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<footer>`), skip link, focus movement to the page `<h1>` on client route navigation, `aria-describedby` linking form hints/errors, and high-contrast `:focus-visible` outlines.
  - **Accordion (`accordion.md`)**: Native `<details>` / `<summary>` elements with `::details-content` CSS animation (`interpolate-size: allow-keywords`), `prefers-reduced-motion` guard, and accessible `Expand all` / `Collapse all` state sync.
  - **Copy Button (`copy-button.md`)**: Sibling `role="status"` live region (never inside `<button>`), non-disabled feedback, icon + text confirmation, VoiceOver repeat no-break space safeguard, and `execCommand('copy')` fallback.
  - **Forms (`forms.md`)**: Single-column readability, `autocomplete`, `inputmode`, `enterkeyhint`, `min-height: 48px`, `font-size >= 1rem` to prevent iOS zoom, and React 19 `useActionState` / `useFormStatus`.

## 2. Visual System Override (Client Direction)
- The PRD Section 8.2 suggested a warm parchment/flame/indigo starter palette. Per explicit client build directive:
  - **Primary colour**: Blue (`#1D4ED8`, deep navy `#0C1F4D`)
  - **Accent colour**: Red (`#DC2626`)
  - **Canvas background**: Very light blue (`#F4F8FF`) with crisp white surfaces (`#FFFFFF`) and soft blue structural sections (`#EAF1FE`)
  - **Typography**: Self-hosted **Poppins** (`@fontsource/poppins`, weights 400, 500, 600, 700) used consistently throughout headings, UI controls, and body copy.

## 3. Programme Data Model & Certificate Level
- All 34 supplied programmes live in `src/content/programs.ts`.
- The `'certificate'` level (3 months) is defined in `Level` and `LEVEL_META`, while `ACTIVE_LEVELS` filters out levels with zero programmes so the UI hides Certificate until client supplies tracks (PRD Q1).

## 4. Formspree & Document Uploads
- All five forms (Application, Contact, Payment Confirmation, Certificate Request, Newsletter) post via `fetch` with `Accept: application/json` to `VITE_FORMSPREE_*` endpoints and include `_subject`, `_replyto`, and a `_gotcha` honeypot.
- Because Formspree's free tier does not support file uploads, `/apply/success` instructs applicants to email passport photos and credentials to `admissions@pillarsoffirebiblecollege.org` quoting their `PFBCI-YYYYMMDD-XXXX` reference number.
