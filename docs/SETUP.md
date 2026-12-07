# Setup guide

For the person setting the site up (a developer or a technically comfortable volunteer). Plan on about an hour the first time.

## 1. Local development (no accounts needed)

1. Install **Node 22.18 or newer** (<https://nodejs.org>). Check with `node -v`.
2. In the project folder:

   ```bash
   npm install
   cp .env.example .env.local
   npm run dev
   ```

3. Open <http://localhost:3000>.

Leave `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` blank for now. The site then runs in **development preview mode** (read-only migrated content; forms validate but store nothing; `/admin` is a read-only preview). That is the quickest way to review content and design.

If `next dev` fails with a Turbopack worker or "spawning node" error (seen in locked-down sandboxes where `node` is not on the `PATH`), use `npx next dev --webpack`.

## 2. Create the Supabase project

1. Create a project at <https://supabase.com>. Choose a region near Seattle (for example *West US (Oregon)*). Save the database password in the organisation's password manager.
2. In **Authentication**, keep email sign-in on and **turn off "Allow new users to sign up"** (Supabase moves menu items around; look for the sign-up toggle under the sign-in providers). Staff accounts are created by an administrator; the public must never be able to register.
3. Recommended: review the session and password-strength options in the same Authentication area, and use a long, unique password for every staff account (the portal signs in with email and password; it has no multi-factor step yet — see [DEPLOYMENT.md](DEPLOYMENT.md#not-verified-and-follow-ups)).
4. **Project Settings → API**: copy the *Project URL* and the *anon / publishable* key. You will also see a *service_role* key; treat it like a master password.

## 3. Apply the database schema

The whole schema, Row Level Security (RLS) policies and the `media` storage bucket are in one file: `supabase/migrations/0001_init.sql`.

**Easiest:** Supabase dashboard → **SQL Editor → New query**, paste the file's contents, **Run**. It should finish without errors.

**Or** with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.

What it creates:

- Tables for pages, programs, announcements, events, gallery, teams, people, impact figures, music library, collections, alumni, mailing list, inquiries, site settings and staff profiles.
- RLS on every table. The public can read only published, permitted rows; the public can *insert* into the mailing list, inquiries and alumni submissions, but cannot read them back.
- Column-level privileges so the public API cannot read staff-only columns (`review_note`) or private alumni columns (contact email, reflection, consent text).
- A public-read, staff-write `media` bucket limited to JPEG, PNG, WebP and AVIF up to 5 MB.

If you later add a column that the public site must read, **re-grant it to `anon`** in a new migration (the grants are column-level on purpose). See `supabase/migrations/0001_init.sql` for the pattern.

## 4. Configure the environment

Put these in `.env.local` (and later in Vercel):

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `http://localhost:3000` locally; the real `https://…` domain in production. Used for canonical links, sitemap, Open Graph and calendar export. |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Anon / publishable key. Safe in the browser **because RLS is on**. |
| `NEXT_PUBLIC_MAP_STYLE_URL` | no | A MapLibre style URL. Blank uses OpenStreetMap raster tiles (fine for a small site; see [DEPLOYMENT.md](DEPLOYMENT.md#maps)). |
| `SUPABASE_SERVICE_ROLE_KEY` | scripts only | Used **only** by `npm run seed:supabase` and `npm run migrate:media` on your own computer. **Never** add it to Vercel, never prefix it with `NEXT_PUBLIC_`, never commit it. |

`.env.local` is git-ignored.

## 5. Load the migrated content

```bash
npm run check:data                    # sanity-check the content first
npm run seed:supabase -- --dry-run    # shows what would be written
npm run seed:supabase                 # adds anything missing; never overwrites edits
```

Safe to re-run. `--force` overwrites existing rows with the seed versions and asks you to type `OVERWRITE` first; use it only on a fresh project.

Everything migrated from Wix is loaded as published, but anything uncertain carries a **needs-review** flag and a note for the board (see [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md)). Site settings are loaded with their defaults; unknown values (EIN, Zelle QR, official registration form…) stay empty.

### Photos

Migrated pages still point at images on the old Wix CDN so the site looks complete on day one. Before the old Wix site is switched off, copy them into your own storage:

```bash
npm run migrate:media -- --dry-run
npm run migrate:media
```

This copies only images NWCC already published, into the `media` bucket under `legacy/`, and rewrites the image URLs in the database. It refuses files that are not JPEG/PNG/WebP/AVIF or are over 5 MB. Re-run to retry failures.

## 6. Create the first administrator

Sign-ups are disabled, so create the account by hand.

1. Supabase → **Authentication → Users → Add user → Create new user**. Enter the person's email and a strong password, and tick **Auto Confirm User**.
2. **SQL Editor**, run (change the email and name):

   ```sql
   insert into public.profiles (id, email, full_name, role)
   select id, email, 'Full Name', 'admin'
   from auth.users
   where email = 'person@example.org';
   ```

3. Go to `/admin/login` on your site and sign in.

Roles: `admin` (everything), `editor` (website content only; no settings, inbox, mailing list or alumni approvals), `music_director` (music library and collections only). See [ADMIN-GUIDE.md](ADMIN-GUIDE.md#roles). A signed-in user who has no profile row is treated as not staff and is sent back to the login page.

To remove access: delete the profile row (and the auth user).

## 7. Verify before going live

```bash
npm run typecheck
npm run check:data
npm run build && npm start
```

Then, on a **staging** Supabase project and deployment, walk through:

1. `/admin/login` → sign in → Dashboard lists the "To confirm" items.
2. Edit and save a record; reload the public page (changes appear immediately because saving revalidates the site).
3. Upload a photo in a record's image field.
4. Submit the contact form, the *Invite NWCC to Perform* form and the mailing-list form; check `/admin/inbox`.
5. Submit an alumni profile; approve it in `/admin/alumni`; confirm it appears on `/alumni` with only the campus and metro area.
6. Confirm that an *editor* account cannot open Settings and a *music_director* account sees only the music library.
7. With a logged-out browser, request a table that should be private (for example `…/rest/v1/inquiries`) using the anon key and confirm it returns nothing.

These flows were written against the schema and type-checked but have **not been run against a live Supabase project** by the developer of this repository. Do this walk-through before relying on them.
