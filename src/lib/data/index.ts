import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import { publicClient } from "@/lib/supabase/public";
import { SETTING_DEFS } from "@/lib/settings/defs";
import { matchesSlug } from "@/lib/utils";
import { isUpcoming } from "@/lib/utils/dates";
import { SEED, type SeedTable } from "./seed";
import type {
  AlumniProfile,
  Announcement,
  GalleryItem,
  ImpactMetric,
  MusicCollection,
  MusicItem,
  NwccEvent,
  Page,
  Person,
  Program,
  SettingsMap,
  SettingValue,
  Team,
} from "@/types";

/*
 * Public data access. With Supabase configured the rows come from the database (Row Level Security enforces what is
 * public). Without it, the migrated legacy content from ./seed is returned — development preview only.
 * The visibility rules below mirror the RLS policies so both paths behave the same.
 */

const visible: { [K in SeedTable]: (row: never) => boolean } = {
  announcements: (r: Announcement) => r.status !== "draft",
  events: (r: NwccEvent) => r.published,
  gallery_items: (r: GalleryItem) => r.published && r.permission_status !== "pending",
  impact_metrics: (r: ImpactMetric) => r.published && !r.needs_review,
  music_collections: (r: MusicCollection) => r.published,
  music_items: (r: MusicItem) => r.published,
  pages: (r: Page) => r.published,
  people: (r: Person) => r.published,
  programs: (r: Program) => r.published,
  teams: (r: Team) => r.published,
};

// The anonymous key is visible in the browser, so the database only lets it read public columns. Internal review notes
// are excluded by a column-level grant (see the migration), and we never ask for them here.
const PUBLIC_COLUMNS = Object.fromEntries(
  (Object.keys(SEED) as SeedTable[]).map((t) => {
    const columns = new Set<string>(["id"]);
    for (const row of SEED[t] as unknown as Record<string, unknown>[]) for (const k of Object.keys(row)) columns.add(k);
    columns.delete("review_note");
    return [t, [...columns].join(",")];
  }),
) as Record<SeedTable, string>;

async function load<T>(table: SeedTable): Promise<T[]> {
  let rows: T[];
  if (!isSupabaseConfigured) {
    rows = (SEED[table] as unknown as T[]).slice();
  } else {
    const { data, error } = await publicClient().from(table).select(PUBLIC_COLUMNS[table]);
    if (error) throw new Error(`Could not load ${table}: ${error.message}`);
    rows = (data ?? []) as T[];
  }
  return rows.filter((r) => (visible[table] as (row: T) => boolean)(r));
}

// ── Settings ──────────────────────────────────────────────────
export async function getSettings(): Promise<SettingsMap> {
  const settings: SettingsMap = Object.fromEntries(SETTING_DEFS.map((d) => [d.key, d.default]));
  if (!isSupabaseConfigured) return settings;
  const { data, error } = await publicClient().from("site_settings").select("key,value");
  if (error) throw new Error(`Could not load settings: ${error.message}`);
  for (const row of data ?? []) settings[row.key as string] = row.value as SettingValue;
  return settings;
}

export const str = (s: SettingsMap, key: string): string | null => {
  const v = s[key];
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
export const flag = (s: SettingsMap, key: string): boolean => s[key] === true;

/** Registration counts as open only when the board has confirmed it AND supplied the official form link. */
export const registrationLive = (s: SettingsMap): boolean => str(s, "registration.status") === "open" && Boolean(str(s, "registration.official_url"));

// ── Programs ──────────────────────────────────────────────────
export async function getPrograms(): Promise<Program[]> {
  return (await load<Program>("programs")).sort((a, b) => a.sort_order - b.sort_order);
}
export async function getProgram(slug: string): Promise<Program | null> {
  return (await getPrograms()).find((p) => p.slug === slug) ?? null;
}

// ── Announcements ─────────────────────────────────────────────
export async function getAnnouncements(): Promise<Announcement[]> {
  return (await load<Announcement>("announcements")).sort((a, b) => b.published_on.localeCompare(a.published_on));
}
/** Matches the canonical slug OR any legacy Wix slug. */
export async function findAnnouncement(slug: string): Promise<Announcement | null> {
  return (await getAnnouncements()).find((a) => matchesSlug(a, slug)) ?? null;
}

// ── Events ────────────────────────────────────────────────────
export async function getEvents(): Promise<NwccEvent[]> {
  return (await load<NwccEvent>("events")).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}
export async function getUpcomingEvents(limit?: number): Promise<NwccEvent[]> {
  const now = new Date();
  const list = (await getEvents()).filter((e) => isUpcoming(e, now));
  return limit ? list.slice(0, limit) : list;
}
export async function getPastEvents(): Promise<NwccEvent[]> {
  const now = new Date();
  return (await getEvents()).filter((e) => !isUpcoming(e, now) && e.status !== "cancelled").sort((a, b) => b.starts_at.localeCompare(a.starts_at));
}
export async function findEvent(slug: string): Promise<NwccEvent | null> {
  return (await getEvents()).find((e) => matchesSlug(e, slug)) ?? null;
}

// ── Gallery, people, impact, pages ────────────────────────────
export async function getGallery(): Promise<GalleryItem[]> {
  return (await load<GalleryItem>("gallery_items")).sort((a, b) => a.sort_order - b.sort_order);
}
export async function getTeams(): Promise<Team[]> {
  return (await load<Team>("teams")).sort((a, b) => a.sort_order - b.sort_order);
}
export async function getPeople(): Promise<Person[]> {
  return (await load<Person>("people")).sort((a, b) => a.sort_order - b.sort_order);
}
export async function getImpactMetrics(): Promise<ImpactMetric[]> {
  return (await load<ImpactMetric>("impact_metrics")).sort((a, b) => a.sort_order - b.sort_order);
}
export async function getPage(slug: string): Promise<Page | null> {
  return (await load<Page>("pages")).find((p) => p.slug === slug) ?? null;
}

// ── Music library ─────────────────────────────────────────────
export async function getMusicItems(): Promise<MusicItem[]> {
  return (await load<MusicItem>("music_items")).sort((a, b) => a.composer.localeCompare(b.composer) || a.title.localeCompare(b.title));
}
export async function getMusicCollections(): Promise<MusicCollection[]> {
  return (await load<MusicCollection>("music_collections")).sort((a, b) => a.sort_order - b.sort_order);
}

// ── Alumni (public-safe columns only) ─────────────────────────
export const ALUMNI_PUBLIC_COLUMNS =
  "id,slug,display_name,photo_url,university,university_lat,university_lng,graduation_year,major,career_field,metro_area,nwcc_participation,reflection,status";

/** No alumni are ever invented: in preview mode (no database) this is an empty list. */
export async function getAlumni(): Promise<AlumniProfile[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient().from("alumni_profiles").select(ALUMNI_PUBLIC_COLUMNS).eq("status", "approved");
  if (error) throw new Error(`Could not load alumni: ${error.message}`);
  return ((data ?? []) as unknown as AlumniProfile[]).map((a) => ({
    ...a,
    university_lat: a.university_lat === null ? null : Number(a.university_lat),
    university_lng: a.university_lng === null ? null : Number(a.university_lng),
  }));
}
