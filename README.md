# Northwest Collaborative Center — website

The rebuilt website for **Northwest Collaborative Center (NWCC)**, a volunteer-run 501(c)(3) youth music and education nonprofit in Kirkland, WA. *We Bring Music and Education to All.*

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · MapLibre · deploys to Vercel.

## What is in the site

| Area | Routes |
| --- | --- |
| Home, About, Programs | `/`, `/about`, `/programs`, `/programs/[slug]` |
| Announcements & newsletters (search, categories, pagination, archive) | `/announcements`, `/announcements/[slug]` |
| Calendar (month / list / past, filters, per-event page, `.ics` export) | `/calendar`, `/calendar.ics`, `/performances/[slug]/ics` |
| Performance archive and photo gallery (accessible lightbox) | `/performances`, `/performances/[slug]`, `/projects/[slug]`, `/gallery` |
| Student leadership, volunteer recognition | `/leadership`, `/service` |
| Join, donate, contact (incl. "Invite NWCC to Perform", mailing list) | `/join`, `/donate`, `/contact` |
| Alumni network (map with clustering, filters, list view, opt-in submission) | `/alumni` |
| Music library (links to IMSLP only; nothing is hosted or copied) | `/music-library` |
| Privacy, accessibility | `/privacy`, `/accessibility` |
| Staff portal (role-based) | `/admin` |

Every old Wix address keeps working. See [docs/MIGRATION-REPORT.md](docs/MIGRATION-REPORT.md).

## Quick start

Requires **Node 22.18 or newer** (the seed scripts load TypeScript directly).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. With the two Supabase variables left blank the site runs in **development preview mode**:

- Pages show the migrated legacy content from `src/lib/data/seed/`.
- Forms validate, but **nothing is stored** (the form says so).
- `/admin` is a **read-only** preview and exists only outside production builds. A production build without Supabase refuses to open `/admin`.

Nothing in preview mode pretends to save. To store data, follow [docs/SETUP.md](docs/SETUP.md).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run check:data` | Integrity checks on the migrated content, schema and admin fields. **Run before every deploy.** |
| `npm run seed:supabase` | Load migrated content and default settings into Supabase (never overwrites edits unless `--force`) |
| `npm run migrate:media` | Copy photos still hosted on Wix into your Supabase `media` bucket |

## Documentation

| Document | For |
| --- | --- |
| [docs/SETUP.md](docs/SETUP.md) | Developer: local setup, Supabase project, migration, seeding, first admin |
| [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md) | Board and staff: day-to-day editing, roles, approvals |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel, domain cut-over, environment, hardening |
| [docs/MIGRATION-REPORT.md](docs/MIGRATION-REPORT.md) | What moved from the old site, what changed, what was withheld |
| [docs/OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md) | **Decisions and approvals the board must give before launch** |
| [docs/media-manifest.json](docs/media-manifest.json) | Photos and videos found on the old pages |

## How the project is organised

```
src/app/(site)/        public pages          src/app/admin/       staff portal
src/components/        UI, forms, home, calendar, gallery, alumni map, admin
src/lib/data/          data layer: Supabase when configured, seed content otherwise
src/lib/data/seed/     migrated legacy content (the source for the first import)
src/lib/settings/      editable site settings and their review flags
src/lib/admin/         role checks, resource definitions, server actions
src/lib/validation/    zod schemas shared by forms and admin
supabase/migrations/   database schema, Row Level Security and storage policies
scripts/               seed, media migration and data checks
```

## Principles the code enforces

- **No invented facts.** Anything the old site did not state (EIN, bio, founding date, statistics, donation details, the official registration form) is blank, hidden or marked "needs confirming" until a board member supplies it in `/admin`.
- **Unconfirmed items never look official.** Registration appears open only when the status is set to *Open* **and** an official form link exists. The Zelle QR appears only after the treasurer marks it verified.
- **Privacy by default.** No student surnames or phone numbers are published. Alumni appear only if they opted in, were confirmed adult, and an administrator approved them; only a campus point and metro area are shown. Review notes are hidden from the public API by column-level grants.
- **No copyrighted scores.** The music library links to IMSLP and records each work's licence and review status. Nothing is copied or mirrored.
- **Built for WCAG 2.2 AA.** Semantic landmarks, one `h1` per page, skip link, visible focus, text alternatives on every image, status shown as icon plus text (never colour alone), reduced-motion support, a native-`<dialog>` gallery lightbox, and a list view that mirrors the alumni map. A manual audit with a screen reader, zoom and keyboard-only use is still outstanding (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#not-verified-and-follow-ups)); the Accessibility Statement says so.

## Known limits

See "Not verified / follow-ups" in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#not-verified-and-follow-ups). In short: the Supabase-connected flows (saving, uploads, form storage, sign-in, alumni approval) were written against the schema and typechecked, but **were not run against a live Supabase project**; do that on a staging project first.

`AGENTS.md` is generated by `next dev` and tells coding agents to read Next.js's bundled docs. It is harmless and can be kept or deleted.
