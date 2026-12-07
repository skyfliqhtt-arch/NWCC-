# Deployment guide

Target: **Vercel** (the framework's native host) with **Supabase** for data. Complete [SETUP.md](SETUP.md) on a *staging* Supabase project first.

## 1. Deploy to Vercel

1. Push the repository to GitHub (or GitLab/Bitbucket) and **Import** it in Vercel. Framework preset: *Next.js*. Defaults for build and output are correct.
2. Set **Node.js 22.x** under Project → Settings → General (the repo declares `>=22.18.0`).
3. Add environment variables (Project → Settings → Environment Variables), for *Production* and *Preview*:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.northwest-cc.org` (the final public address) |
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon / publishable key |
   | `NEXT_PUBLIC_MAP_STYLE_URL` | optional, see [Maps](#maps) |

   **Do not add `SUPABASE_SERVICE_ROLE_KEY` to Vercel.** The running site never needs it; it is for the seed and media scripts on a trusted computer only.
4. **Production safety:** if the two Supabase variables are missing in a *production* build, the site still serves the seed content, forms say they are not stored, and `/admin` refuses to open. It never fakes a working admin. Check that Supabase is configured by signing in at `/admin/login`.
5. Deploy. Use a Preview deployment with a **staging** Supabase project to test before pointing the real domain at it.

Use separate Supabase projects for staging and production so test submissions never reach the real inbox.

## 2. Pre-launch checklist

- [ ] [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) reviewed by the board; every item answered or consciously left hidden.
- [ ] `npm run check:data`, `npm run typecheck` and `npm run build` pass.
- [ ] Settings → no unconfirmed item is showing as fact (Dashboard → *To confirm* reviewed).
- [ ] Registration: official form URL chosen and status set to *Open*, **or** left unconfirmed (the Join page then offers email).
- [ ] Donate: Zelle QR verified by the treasurer, **or** left hidden.
- [ ] `npm run migrate:media` run (photos copied off the Wix CDN), then re-check the pages.
- [ ] Photo permissions confirmed for every gallery item that shows a student ([ADMIN-GUIDE.md](ADMIN-GUIDE.md)).
- [ ] Privacy Policy and Accessibility Statement reviewed by the board (effective dates added).
- [ ] Manual accessibility pass: keyboard only, a screen reader (VoiceOver and NVDA), 200% and 400% zoom, forced-colours mode. Record the date in the Accessibility Statement.
- [ ] Test the contact, perform-request, mailing-list and alumni forms end to end on staging, and confirm the inbox receives them.
- [ ] Confirm that someone is assigned to read `/admin/inbox` regularly (the site does **not** send email notifications; see follow-ups).

## 3. Domain cut-over from Wix

1. Add `www.northwest-cc.org` and `northwest-cc.org` to the Vercel project (Settings → Domains); Vercel shows the DNS records to create. Choose one as canonical and let Vercel redirect the other.
2. Lower the DNS TTL a day beforehand. Keep the Wix site live until the new one is verified on a preview URL.
3. Switch DNS at the registrar. The old Wix pages stop resolving, so **the legacy redirects are what keep old links alive**: `/about-us`, `/announcements`, `/key-dates`, `/newsletter-nov-2025`, `/about-4`, `/team-3`, `/teammembers`, `/registration`, `/donation`, `/recent-performances`, `/projects`, `/gallery`, `/contact-us` and each individual announcement or concert URL. They are permanent (HTTP 308) redirects; the full table is in [MIGRATION-REPORT.md](MIGRATION-REPORT.md). After cut-over, click through every legacy URL.
4. In Google Search Console, add the property, submit `https://<domain>/sitemap.xml`, and use *Change of address* only if the domain changes (it does not here).
5. Keep the Wix subscription for a short grace period if anything has not been exported; do not delete it until [media-manifest.json](media-manifest.json) has been worked through and the YouTube clips and photos listed there are re-added where wanted.
6. After the old CDN is no longer needed, remove the `static.wixstatic.com` entry from `images.remotePatterns` in `next.config.mjs`.

## Maps

The alumni map uses MapLibre. With `NEXT_PUBLIC_MAP_STYLE_URL` empty it draws **OpenStreetMap raster tiles** (attribution shown). That is acceptable for a very small site, but OpenStreetMap's public tile servers are not intended for production traffic and may block heavy use. For a real launch, create a free-tier account with a tile provider (MapTiler, Stadia Maps, Protomaps, or similar), put its *style URL* into `NEXT_PUBLIC_MAP_STYLE_URL`, and follow that provider's attribution and key-restriction rules (restrict the key to your domain). The map's own cluster and point layers are plain circles with no text, so they do not depend on a style's fonts; exact counts and details are in the list view.

## Caching and performance

- Public pages are rendered with a **5-minute revalidation window**, and every admin save revalidates the whole site at once, so edits appear immediately.
- Images use `next/image` (AVIF/WebP, responsive sizes). Large photos should be uploaded at around 2000 px on the long edge.
- The map library loads only on `/alumni`, and only when that page is opened.
- Run a Lighthouse pass on staging (mobile) for Home, Calendar, Gallery and Alumni and note the results; the project aims for good Core Web Vitals but they have not been measured on a deployed build.

## Hardening

What is already in place:

- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`; `X-Powered-By` removed.
- Row Level Security on every table; the public role can only read published/approved rows and insert into three form tables; column-level grants hide staff-only and private columns; admin pages and every server action re-check the user's role.
- Forms: server-side validation (zod), a honeypot field, a minimum-fill-time check, and per-IP rate limiting.
- Admin: CSV export neutralises spreadsheet formulas; uploaded files are restricted to four image types and 5 MB; IMSLP links must be `https://imslp.org`; other link fields accept only web addresses (no `javascript:` or other schemes).
- Alumni: opt-in, adult confirmation, admin approval, metro-level location, no contact details on the public API.

Recommended next steps:

1. **Content-Security-Policy.** Not set yet. Add a CSP (start in report-only mode) that allows `self`, the Supabase project, `i.ytimg.com`, the map tile host and inline styles that Next requires. This needs testing against the real hosts.
2. **Stronger bot protection.** The in-memory rate limiter is per server instance, so on serverless hosting it is a speed bump rather than a wall. Add Vercel Firewall rate-limit rules on the form routes, or Cloudflare Turnstile in front of the contact, perform-request, mailing-list and alumni forms.
3. **Multi-factor sign-in for staff.** The admin signs in with email and password. Supabase supports TOTP; wiring it into `/admin/login` is a follow-up. Until then, require long unique passwords and keep the number of administrators small.
4. **Backups.** Enable Supabase backups (point-in-time recovery needs a paid plan) and periodically download the mailing-list CSV and `media` bucket.
5. **Email notifications.** Form submissions are stored for the inbox only. Add a Supabase Database Webhook or Edge Function (or a Resend/Postmark call) if staff want an email when a message or alumni profile arrives.
6. **Dependency hygiene.** Run `npm audit` and keep Next.js, React and Supabase libraries current (enable Dependabot).
7. **Monitoring.** Enable Vercel Analytics or another **cookie-free** analytics tool if the board wants traffic numbers, and update the Privacy Policy to say so. The site currently sets no analytics or advertising cookies.

## Not verified and follow-ups

Be clear-eyed about what has and has not been proven:

**Verified in development (preview mode, no Supabase):** typecheck, data integrity checks, production build (59 pages), every public route and every legacy redirect, home, calendar, gallery lightbox (keyboard and focus return), contact-form validation, the mobile menu, the read-only admin preview (dashboard, lists, edit forms, settings, alumni, inbox), and the keyboard focus order and skip link on the home page.

**Written and type-checked, but not exercised against a live Supabase project:** sign-in, role enforcement, saving and deleting records, image upload, settings, form storage, mailing-list export, alumni submission and approval, the seed and media scripts, and the RLS policies and column grants. Run the walk-through in [SETUP.md](SETUP.md#7-verify-before-going-live) on staging and fix anything it uncovers before launch.

**Not done:**

- A manual accessibility audit (screen reader, zoom, forced colours) and a Lighthouse/Core Web Vitals measurement on a deployed build.
- The alumni map has not been exercised with real data: no alumni exist, so only the empty state was seen. Test the map with a few approved test profiles on staging (clustering, filters, list view, keyboard use).
- Content-Security-Policy, MFA, email notifications and CAPTCHA (above).
- YouTube clips and photos that could not be extracted from the Wix pages (listed in [media-manifest.json](media-manifest.json)).
- Automated tests (unit or end-to-end). `npm run check:data` covers content integrity only.
- Student-facing member login and rehearsal-materials area. The old homepage publicly linked rehearsal PDFs; they are preserved as published but should move behind a login in a later phase (flagged in the dashboard).
