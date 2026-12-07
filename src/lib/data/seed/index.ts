// Development-preview data: the legacy site's content, migrated. Used only when Supabase is not configured.
// Stable preview ids are derived from slugs so admin preview links work.
import type {
  Announcement,
  GalleryItem,
  ImpactMetric,
  MusicCollection,
  MusicItem,
  NwccEvent,
  Page,
  Person,
  Program,
  Team,
} from "@/types";
import { announcements } from "./announcements.ts";
import { events } from "./events.ts";
import { gallery } from "./gallery.ts";
import { impact } from "./impact.ts";
import { musicCollections, musicItems } from "./music.ts";
import { pages } from "./pages.ts";
import { people, teams } from "./people.ts";
import { programs } from "./programs.ts";

function withIds<T extends { slug: string }>(prefix: string, rows: T[]): (T & { id: string })[] {
  return rows.map((r) => ({ ...r, id: `preview-${prefix}-${r.slug}` }));
}

export const SEED = {
  announcements: withIds("announcement", announcements) as Announcement[],
  events: withIds("event", events) as NwccEvent[],
  gallery_items: withIds("gallery", gallery) as GalleryItem[],
  impact_metrics: withIds("impact", impact) as ImpactMetric[],
  music_collections: withIds("collection", musicCollections) as MusicCollection[],
  music_items: withIds("music", musicItems) as MusicItem[],
  pages: withIds("page", pages) as Page[],
  people: withIds("person", people) as Person[],
  programs: withIds("program", programs) as Program[],
  teams: withIds("team", teams) as Team[],
};

export type SeedTable = keyof typeof SEED;
