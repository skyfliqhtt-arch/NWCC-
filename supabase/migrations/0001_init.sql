-- ════════════════════════════════════════════════════════════════════
-- NWCC website — initial schema, Row Level Security and storage
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Helpers ─────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ── Staff accounts ──────────────────────────────────────────────────
-- Roles:  admin          → everything
--         editor         → website content (not settings, mailing list, inquiries)
--         music_director → music library only
-- Public sign-ups should be DISABLED in Supabase Auth settings. Invite staff from the
-- dashboard, then insert their profile (see docs/ADMIN-GUIDE.md).
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        text not null check (role in ('admin', 'editor', 'music_director')),
  created_at  timestamptz not null default now()
);

create or replace function public.current_staff_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_staff_role() = 'admin', false)
$$;

create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_staff_role() in ('admin', 'editor'), false)
$$;

create or replace function public.is_music_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_staff_role() in ('admin', 'editor', 'music_director'), false)
$$;

alter table public.profiles enable row level security;
create policy "staff read own profile" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "admins manage profiles" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Site settings (central, editable configuration) ─────────────────
create table public.site_settings (
  key          text primary key,
  value        jsonb,
  is_public    boolean not null default true,
  needs_review boolean not null default false,
  review_note  text,
  updated_at   timestamptz not null default now()
);
create trigger site_settings_updated before update on public.site_settings
  for each row execute function public.set_updated_at();
alter table public.site_settings enable row level security;
create policy "public reads public settings" on public.site_settings
  for select to anon, authenticated using (is_public or public.is_editor());
create policy "admins write settings" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Pages (About, Volunteer Recognition, Privacy, Accessibility) ────
create table public.pages (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  summary      text not null default '',
  body         text not null default '',
  published    boolean not null default true,
  needs_review boolean not null default false,
  review_note  text,
  updated_at   timestamptz not null default now()
);
create trigger pages_updated before update on public.pages
  for each row execute function public.set_updated_at();

-- ── Programs ────────────────────────────────────────────────────────
create table public.programs (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique,
  parent_slug          text,
  title                text not null,
  kind                 text not null check (kind in ('core', 'enrichment', 'special')),
  status               text not null check (status in ('active', 'recruiting', 'seasonal', 'in_development', 'historical')),
  tagline              text not null default '',
  summary              text not null default '',
  description          text not null default '',
  audience             text,
  eligibility          text,
  instruments          text,
  schedule             text,
  location             text,
  objectives           text[] not null default '{}',
  contribution_note    text,
  registration_status  text not null default 'unconfirmed'
                         check (registration_status in ('open', 'waitlist', 'closed', 'not_applicable', 'unconfirmed')),
  image_url            text,
  image_alt            text,
  contact_email        text,
  sort_order           int not null default 100,
  published            boolean not null default true,
  needs_review         boolean not null default false,
  review_note          text,
  source_url           text,
  updated_at           timestamptz not null default now()
);
create trigger programs_updated before update on public.programs
  for each row execute function public.set_updated_at();

-- ── Announcements & newsletters ─────────────────────────────────────
create table public.announcements (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  legacy_slugs  text[] not null default '{}',
  title         text not null,
  published_on  date not null,                       -- publication date (NOT the event date)
  category      text not null check (category in (
                  'organization-updates', 'performances', 'rehearsal-notices', 'registration',
                  'educational-programs', 'student-achievements', 'community-outreach', 'fundraising')),
  summary       text not null default '',
  body          text not null default '',            -- light Markdown
  image_url     text,
  image_alt     text,
  featured      boolean not null default false,
  links         jsonb not null default '[]',         -- [{label, url}]
  event_slug    text,                                -- optional associated event
  status        text not null default 'published' check (status in ('draft', 'published', 'archived')),
  is_newsletter boolean not null default false,
  legacy_url    text,
  needs_review  boolean not null default false,
  review_note   text,
  updated_at    timestamptz not null default now()
);
create index announcements_published_on_idx on public.announcements (published_on desc);
create trigger announcements_updated before update on public.announcements
  for each row execute function public.set_updated_at();

-- ── Events (one record feeds calendar, home page, performance archive) ──
create table public.events (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  legacy_slugs     text[] not null default '{}',
  title            text not null,
  event_type       text not null check (event_type in ('concert', 'rehearsal', 'meeting', 'class', 'other')),
  ensemble         text not null default 'NWCC' ,     -- e.g. Chamber, Choir, Chamber + Choir
  starts_at        timestamptz not null,
  ends_at          timestamptz,
  date_label       text,                              -- shown instead of the date when only approximate
  date_approximate boolean not null default false,
  call_time        text,
  venue_name       text,
  address          text,
  summary          text not null default '',
  description      text not null default '',
  program          text[] not null default '{}',      -- pieces / running order, one per entry
  schedule         text[] not null default '{}',      -- rehearsal schedule lines
  media            jsonb not null default '[]',       -- [{label, url}] — YouTube links become embeds/thumbnails
  beneficiary      text,                              -- collaborating organization / cause
  community_impact text,
  image_url        text,
  image_alt        text,
  status           text not null default 'scheduled' check (status in ('scheduled', 'cancelled', 'completed')),
  published        boolean not null default true,
  needs_review     boolean not null default false,
  review_note      text,
  updated_at       timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at);
create trigger events_updated before update on public.events
  for each row execute function public.set_updated_at();

-- ── Gallery ─────────────────────────────────────────────────────────
create table public.gallery_items (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  title              text not null,
  caption            text not null default '',
  alt_text           text not null check (length(trim(alt_text)) > 0),   -- alt text is required
  image_url          text not null,
  collection         text not null check (collection in (
                       'chamber', 'choir', 'violin-education', 'teaching', 'enrichment',
                       'community-outreach', 'student-leadership', 'behind-the-scenes')),
  event_slug         text,
  taken_on           date,
  -- 'confirmed' = signed permission on file; 'legacy_published' = already public on the old site,
  -- permission still to be confirmed; 'pending' = NOT shown publicly.
  permission_status  text not null default 'pending' check (permission_status in ('confirmed', 'legacy_published', 'pending')),
  sort_order         int not null default 100,
  published          boolean not null default true,
  needs_review       boolean not null default false,
  review_note        text,
  updated_at         timestamptz not null default now()
);
create trigger gallery_updated before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- ── People: board and team leads ────────────────────────────────────
create table public.teams (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  summary          text not null default '',
  responsibilities text[] not null default '{}',
  opportunities    text,
  status           text not null default 'active' check (status in ('active', 'recruiting', 'in_development', 'historical')),
  sort_order       int not null default 100,
  published        boolean not null default true,
  needs_review     boolean not null default false,
  review_note      text,
  updated_at       timestamptz not null default now()
);
create trigger teams_updated before update on public.teams
  for each row execute function public.set_updated_at();

create table public.people (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  kind         text not null check (kind in ('board', 'team_lead')),
  title        text not null,
  team_slug    text,
  bio          text,
  photo_url    text,
  photo_alt    text,
  sort_order   int not null default 100,
  published    boolean not null default true,
  needs_review boolean not null default false,
  review_note  text,
  updated_at   timestamptz not null default now()
);
create trigger people_updated before update on public.people
  for each row execute function public.set_updated_at();

-- ── Impact metrics (never published unless a figure is entered) ─────
create table public.impact_metrics (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  label        text not null,
  value        text not null,
  caption      text not null default '',
  source       text,                                 -- where the figure comes from
  as_of        text,                                 -- e.g. "2025–26 season"
  verified     boolean not null default false,
  sort_order   int not null default 100,
  published    boolean not null default false,
  needs_review boolean not null default true,
  review_note  text,
  updated_at   timestamptz not null default now()
);
create trigger impact_updated before update on public.impact_metrics
  for each row execute function public.set_updated_at();

-- ── Music library (links to IMSLP; no files are stored) ─────────────
create table public.music_items (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  title            text not null,
  composer         text not null,
  arranger         text,
  instrumentation  text not null default '',
  ensemble_type    text not null default 'Chamber orchestra',
  period           text not null default 'Unspecified',
  difficulty       text check (difficulty in ('beginner', 'intermediate', 'advanced')),   -- only if verified
  description      text not null default '',
  keywords         text[] not null default '{}',
  imslp_url        text not null,
  full_score_url   text,
  parts_url        text,
  parts_note       text,
  license_status   text not null default 'unreviewed' check (license_status in (
                     'public_domain', 'creative_commons', 'uncertain', 'unreviewed')),
  license_summary  text not null default '',
  license_territory text,
  review_status    text not null default 'unreviewed' check (review_status in ('verified', 'unreviewed', 'needs_attention')),
  last_reviewed_on date,
  published        boolean not null default true,
  updated_at       timestamptz not null default now()
);
create trigger music_items_updated before update on public.music_items
  for each row execute function public.set_updated_at();

create table public.music_collections (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text not null default '',
  item_slugs  text[] not null default '{}',
  is_current_repertoire boolean not null default false,
  sort_order  int not null default 100,
  published   boolean not null default true,
  updated_at  timestamptz not null default now()
);
create trigger music_collections_updated before update on public.music_collections
  for each row execute function public.set_updated_at();

-- ── Alumni network (explicit opt-in, moderated) ─────────────────────
create table public.alumni_profiles (
  id                  uuid primary key default gen_random_uuid(),
  slug                text unique,
  display_name        text not null,
  photo_url           text,
  university          text not null,
  university_lat      numeric(6, 2),                -- rounded to ~1 km: campus / metro level only
  university_lng      numeric(6, 2),
  graduation_year     int check (graduation_year between 1990 and 2100),
  major               text,
  career_field        text,
  metro_area          text,
  nwcc_participation  text,
  reflection          text,
  -- PRIVATE columns (never granted to anon / never selected by the public site):
  contact_email       text not null,
  consent_public      boolean not null check (consent_public = true),
  adult_confirmed     boolean not null check (adult_confirmed = true),
  consent_text        text not null,                -- the exact wording the person agreed to
  consent_recorded_at timestamptz not null default now(),
  removal_requested   boolean not null default false,
  admin_notes         text,
  status              text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'removed')),
  submitted_at        timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create trigger alumni_updated before update on public.alumni_profiles
  for each row execute function public.set_updated_at();

-- ── Mailing list and inquiries (write-only for the public) ──────────
create table public.mailing_list (
  id              uuid primary key default gen_random_uuid(),
  email           text not null unique,
  consent         boolean not null check (consent = true),
  consent_text    text not null,
  source          text not null default 'website',
  subscribed_at   timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table public.inquiries (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null check (kind in ('perform', 'contact', 'alumni_change')),
  name           text not null,
  organization   text,
  email          text not null,
  phone          text,
  message        text not null,
  details        jsonb not null default '{}',        -- preferred date, venue address, audience size …
  status         text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at     timestamptz not null default now()
);

-- ════════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════════
alter table public.pages             enable row level security;
alter table public.programs          enable row level security;
alter table public.announcements     enable row level security;
alter table public.events            enable row level security;
alter table public.gallery_items     enable row level security;
alter table public.teams             enable row level security;
alter table public.people            enable row level security;
alter table public.impact_metrics    enable row level security;
alter table public.music_items       enable row level security;
alter table public.music_collections enable row level security;
alter table public.alumni_profiles   enable row level security;
alter table public.mailing_list      enable row level security;
alter table public.inquiries         enable row level security;

-- Public content: visitors see published rows; editors see and manage everything.
create policy "read published pages" on public.pages
  for select to anon, authenticated using (published or public.is_editor());
create policy "editors manage pages" on public.pages
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published programs" on public.programs
  for select to anon, authenticated using (published or public.is_editor());
create policy "editors manage programs" on public.programs
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published announcements" on public.announcements
  for select to anon, authenticated using (status in ('published', 'archived') or public.is_editor());
create policy "editors manage announcements" on public.announcements
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published events" on public.events
  for select to anon, authenticated using (published or public.is_editor());
create policy "editors manage events" on public.events
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

-- Photos are public only when permission is confirmed (or legacy-published) AND published.
create policy "read permitted gallery items" on public.gallery_items
  for select to anon, authenticated
  using ((published and permission_status in ('confirmed', 'legacy_published')) or public.is_editor());
create policy "editors manage gallery items" on public.gallery_items
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published teams" on public.teams
  for select to anon, authenticated using (published or public.is_editor());
create policy "editors manage teams" on public.teams
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published people" on public.people
  for select to anon, authenticated using (published or public.is_editor());
create policy "editors manage people" on public.people
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

-- A figure is public only when it is published AND not flagged for review (so placeholders can never leak).
create policy "read published verified metrics" on public.impact_metrics
  for select to anon, authenticated using ((published and not needs_review) or public.is_editor());
create policy "editors manage metrics" on public.impact_metrics
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "read published music" on public.music_items
  for select to anon, authenticated using (published or public.is_music_staff());
create policy "music staff manage music" on public.music_items
  for all to authenticated using (public.is_music_staff()) with check (public.is_music_staff());

create policy "read published collections" on public.music_collections
  for select to anon, authenticated using (published or public.is_music_staff());
create policy "music staff manage collections" on public.music_collections
  for all to authenticated using (public.is_music_staff()) with check (public.is_music_staff());

-- ── Alumni: rows AND columns are restricted ─────────────────────────
-- Anonymous visitors may only read approved rows, and only the public columns.
-- contact_email, consent fields and admin notes are not granted to anon at all.
create policy "read approved alumni" on public.alumni_profiles
  for select to anon, authenticated using (status = 'approved' or public.is_admin());
create policy "submit alumni profile" on public.alumni_profiles
  for insert to anon, authenticated
  with check (status = 'pending' and consent_public = true and adult_confirmed = true and removal_requested = false);
create policy "admins manage alumni" on public.alumni_profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.alumni_profiles from anon;
grant select (id, slug, display_name, photo_url, university, university_lat, university_lng,
              graduation_year, major, career_field, metro_area, nwcc_participation, reflection, status)
  on public.alumni_profiles to anon;
grant insert (display_name, photo_url, university, university_lat, university_lng, graduation_year, major,
              career_field, metro_area, nwcc_participation, reflection, contact_email, consent_public,
              adult_confirmed, consent_text, status)
  on public.alumni_profiles to anon;

-- ── Write-only public forms ─────────────────────────────────────────
create policy "join mailing list" on public.mailing_list
  for insert to anon, authenticated with check (consent = true and unsubscribed_at is null);
create policy "admins manage mailing list" on public.mailing_list
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.mailing_list from anon;
grant insert (email, consent, consent_text, source) on public.mailing_list to anon;

create policy "send inquiry" on public.inquiries
  for insert to anon, authenticated with check (status = 'new');
create policy "admins manage inquiries" on public.inquiries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.inquiries from anon;
grant insert (kind, name, organization, email, phone, message, details) on public.inquiries to anon;

-- ════════════════════════════════════════════════════════════════════
-- Internal review notes are for staff only. Anonymous visitors (the public API key is visible in the browser)
-- may read every column of published content EXCEPT review_note. Signed-in staff keep full access.
-- If you add a column later, grant it to anon explicitly: new columns are private by default.
-- ════════════════════════════════════════════════════════════════════
do $
declare t text; cols text;
begin
  foreach t in array array['pages', 'programs', 'announcements', 'events', 'gallery_items', 'teams', 'people', 'impact_metrics'] loop
    select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
      from information_schema.columns
     where table_schema = 'public' and table_name = t and column_name <> 'review_note';
    execute format('revoke select on public.%I from anon', t);
    execute format('grant select (%s) on public.%I to anon', cols, t);
  end loop;
end $;

-- ════════════════════════════════════════════════════════════════════
-- Storage: public "media" bucket for photographs; only staff may upload.
-- ════════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "public reads media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');
create policy "editors upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_editor());
create policy "editors update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_editor());
create policy "editors delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_editor());
