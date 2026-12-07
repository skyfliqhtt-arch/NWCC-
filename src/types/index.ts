// Domain types. These mirror the Supabase columns (snake_case) one-to-one, so the same
// objects flow from seed data (development preview) or from the database (production).

export type Link = { label: string; url: string };

export type ProgramStatus = "active" | "recruiting" | "seasonal" | "in_development" | "historical";
export type RegistrationStatus = "open" | "waitlist" | "closed" | "not_applicable" | "unconfirmed";

export interface Page {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export interface Program {
  id: string;
  slug: string;
  parent_slug: string | null;
  title: string;
  kind: "core" | "enrichment" | "special";
  status: ProgramStatus;
  tagline: string;
  summary: string;
  description: string;
  audience: string | null;
  eligibility: string | null;
  instruments: string | null;
  schedule: string | null;
  location: string | null;
  objectives: string[];
  contribution_note: string | null;
  registration_status: RegistrationStatus;
  image_url: string | null;
  image_alt: string | null;
  contact_email: string | null;
  sort_order: number;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
  source_url: string | null;
}

export const ANNOUNCEMENT_CATEGORIES = [
  "organization-updates",
  "performances",
  "rehearsal-notices",
  "registration",
  "educational-programs",
  "student-achievements",
  "community-outreach",
  "fundraising",
] as const;
export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];

export interface Announcement {
  id: string;
  slug: string;
  legacy_slugs: string[];
  title: string;
  published_on: string; // YYYY-MM-DD — publication date, never an event date
  category: AnnouncementCategory;
  summary: string;
  body: string;
  image_url: string | null;
  image_alt: string | null;
  featured: boolean;
  links: Link[];
  event_slug: string | null;
  status: "draft" | "published" | "archived";
  is_newsletter: boolean;
  legacy_url: string | null;
  needs_review: boolean;
  review_note: string | null;
}

export type EventType = "concert" | "rehearsal" | "meeting" | "class" | "other";

export interface NwccEvent {
  id: string;
  slug: string;
  legacy_slugs: string[];
  title: string;
  event_type: EventType;
  ensemble: string;
  starts_at: string; // ISO timestamp with offset
  ends_at: string | null;
  date_label: string | null;
  date_approximate: boolean;
  call_time: string | null;
  venue_name: string | null;
  address: string | null;
  summary: string;
  description: string;
  program: string[];
  schedule: string[];
  media: Link[];
  beneficiary: string | null;
  community_impact: string | null;
  image_url: string | null;
  image_alt: string | null;
  status: "scheduled" | "cancelled" | "completed";
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export const GALLERY_COLLECTIONS = [
  "chamber",
  "choir",
  "violin-education",
  "teaching",
  "enrichment",
  "community-outreach",
  "student-leadership",
  "behind-the-scenes",
] as const;
export type GalleryCollection = (typeof GALLERY_COLLECTIONS)[number];

export interface GalleryItem {
  id: string;
  slug: string;
  title: string;
  caption: string;
  alt_text: string;
  image_url: string;
  collection: GalleryCollection;
  event_slug: string | null;
  taken_on: string | null;
  permission_status: "confirmed" | "legacy_published" | "pending";
  sort_order: number;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export interface Team {
  id: string;
  slug: string;
  name: string;
  summary: string;
  responsibilities: string[];
  opportunities: string | null;
  status: "active" | "recruiting" | "in_development" | "historical";
  sort_order: number;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export interface Person {
  id: string;
  slug: string;
  name: string;
  kind: "board" | "team_lead";
  title: string;
  team_slug: string | null;
  bio: string | null;
  photo_url: string | null;
  photo_alt: string | null;
  sort_order: number;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export interface ImpactMetric {
  id: string;
  slug: string;
  label: string;
  value: string;
  caption: string;
  source: string | null;
  as_of: string | null;
  verified: boolean;
  sort_order: number;
  published: boolean;
  needs_review: boolean;
  review_note: string | null;
}

export type LicenseStatus = "public_domain" | "creative_commons" | "uncertain" | "unreviewed";

export interface MusicItem {
  id: string;
  slug: string;
  title: string;
  composer: string;
  arranger: string | null;
  instrumentation: string;
  ensemble_type: string;
  period: string;
  difficulty: "beginner" | "intermediate" | "advanced" | null;
  description: string;
  keywords: string[];
  imslp_url: string;
  full_score_url: string | null;
  parts_url: string | null;
  parts_note: string | null;
  license_status: LicenseStatus;
  license_summary: string;
  license_territory: string | null;
  review_status: "verified" | "unreviewed" | "needs_attention";
  last_reviewed_on: string | null;
  published: boolean;
}

export interface MusicCollection {
  id: string;
  slug: string;
  title: string;
  description: string;
  item_slugs: string[];
  is_current_repertoire: boolean;
  sort_order: number;
  published: boolean;
}

/** Public-safe alumni fields — the only columns the website ever selects. */
export interface AlumniProfile {
  id: string;
  slug: string | null;
  display_name: string;
  photo_url: string | null;
  university: string;
  university_lat: number | null;
  university_lng: number | null;
  graduation_year: number | null;
  major: string | null;
  career_field: string | null;
  metro_area: string | null;
  nwcc_participation: string | null;
  reflection: string | null;
  status: "pending" | "approved" | "rejected" | "removed";
}

/** Admin-only view of an alumni submission (includes private columns). */
export interface AlumniSubmission extends AlumniProfile {
  contact_email: string;
  consent_text: string;
  consent_recorded_at: string;
  removal_requested: boolean;
  admin_notes: string | null;
  submitted_at: string;
}

export interface Inquiry {
  id: string;
  kind: "perform" | "contact" | "alumni_change";
  name: string;
  organization: string | null;
  email: string;
  phone: string | null;
  message: string;
  details: Record<string, unknown>;
  status: "new" | "read" | "archived";
  created_at: string;
}

export interface MailingListEntry {
  id: string;
  email: string;
  consent_text: string;
  source: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

export type SettingValue = string | boolean | number | string[] | null;
export type SettingsMap = Record<string, SettingValue>;

export const ANNOUNCEMENT_CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  "organization-updates": "Organization Updates",
  performances: "Performances",
  "rehearsal-notices": "Rehearsal Notices",
  registration: "Registration",
  "educational-programs": "Educational Programs",
  "student-achievements": "Student Achievements",
  "community-outreach": "Community Outreach",
  fundraising: "Fundraising",
};

export const GALLERY_COLLECTION_LABELS: Record<GalleryCollection, string> = {
  chamber: "Chamber performances",
  choir: "Choir",
  "violin-education": "Violin education",
  teaching: "Teaching & mentorship",
  enrichment: "Educational enrichment",
  "community-outreach": "Community outreach",
  "student-leadership": "Student leadership",
  "behind-the-scenes": "Behind the scenes",
};

export const PROGRAM_STATUS_LABELS: Record<ProgramStatus, string> = {
  active: "Currently active",
  recruiting: "Recruiting",
  seasonal: "Seasonal",
  in_development: "In development",
  historical: "Historical",
};
