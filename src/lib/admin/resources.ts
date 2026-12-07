// Config-driven definition of every editable content type. The admin list/edit pages and the save action are all
// generated from this file, so adding a field here adds it to the form, validation and database write.
// Plain data only (no functions): the field list is passed to a client component.
import { ANNOUNCEMENT_CATEGORIES, ANNOUNCEMENT_CATEGORY_LABELS, GALLERY_COLLECTIONS, GALLERY_COLLECTION_LABELS, PROGRAM_STATUS_LABELS } from "../../types/index.ts";
import type { Role } from "./auth.ts";

export type FieldType = "text" | "textarea" | "markdown" | "url" | "imslp" | "email" | "date" | "datetime" | "number" | "boolean" | "select" | "lines" | "links" | "image";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  /** Must be non-empty. Fields that are not required are stored as NULL when blank, unless `blankAsEmpty`. */
  required?: boolean;
  /** NOT NULL text column: store "" instead of NULL when blank. */
  blankAsEmpty?: boolean;
  help?: string;
  options?: { value: string; label: string }[];
  /** Span both columns in the form. */
  wide?: boolean;
}

export interface Resource {
  key: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  roles: Role[];
  titleField: string;
  /** Extra list columns (besides the title) */
  columns: { field: string; label: string }[];
  fields: Field[];
  orderBy: { column: string; ascending: boolean };
  /** public page for "view on site" links, with {slug} */
  publicPath?: string;
}

const EDITORS: Role[] = ["admin", "editor"];
const MUSIC: Role[] = ["admin", "editor", "music_director"];

const opt = (values: Record<string, string>) => Object.entries(values).map(([value, label]) => ({ value, label }));
const slug = (help = "Used in the web address. Leave blank to create it from the title."): Field => ({ name: "slug", label: "URL slug", type: "text", help });

const review: Field[] = [
  { name: "published", label: "Published (visible on the website)", type: "boolean" },
  { name: "needs_review", label: "Needs confirmation by the board", type: "boolean", help: "Shows this item on the dashboard's “To confirm” list." },
  { name: "review_note", label: "What needs confirming", type: "textarea", wide: true },
];

export const RESOURCES: Resource[] = [
  {
    key: "programs",
    table: "programs",
    label: "Programs",
    singular: "program",
    description: "Chamber, choir, education, enrichment and special programs.",
    roles: EDITORS,
    titleField: "title",
    columns: [
      { field: "status", label: "Status" },
      { field: "registration_status", label: "Registration" },
    ],
    orderBy: { column: "sort_order", ascending: true },
    publicPath: "/programs/{slug}",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug(),
      { name: "parent_slug", label: "Parent program slug", type: "text", help: "For sub-programs (e.g. “enrichment”). Leave blank for top-level programs." },
      { name: "kind", label: "Kind", type: "select", required: true, options: opt({ core: "Core", enrichment: "Enrichment", special: "Special" }) },
      { name: "status", label: "Status", type: "select", required: true, options: opt(PROGRAM_STATUS_LABELS) },
      {
        name: "registration_status",
        label: "Registration status",
        type: "select",
        required: true,
        options: opt({ open: "Open", waitlist: "Waitlist", closed: "Closed", not_applicable: "No registration needed", unconfirmed: "Not yet confirmed" }),
      },
      { name: "tagline", label: "Tagline", type: "text", required: true, wide: true },
      { name: "summary", label: "Summary", type: "textarea", required: true, wide: true },
      { name: "description", label: "Description", type: "markdown", required: true, wide: true },
      { name: "audience", label: "Who it is for", type: "text" },
      { name: "eligibility", label: "Eligibility", type: "text" },
      { name: "instruments", label: "Instruments", type: "text" },
      { name: "schedule", label: "Schedule", type: "text", wide: true },
      { name: "location", label: "Location", type: "text", wide: true },
      { name: "objectives", label: "Objectives (one per line)", type: "lines", wide: true },
      { name: "contribution_note", label: "Financial contribution note", type: "textarea", wide: true, help: "Only add an amount once the board has approved it for the current season." },
      { name: "image_url", label: "Photo", type: "image" },
      { name: "image_alt", label: "Photo description (alt text)", type: "text", help: "Describe what the photo shows, for people who cannot see it." },
      { name: "contact_email", label: "Contact email", type: "email" },
      { name: "source_url", label: "Source URL (internal)", type: "url" },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      ...review,
    ],
  },
  {
    key: "announcements",
    table: "announcements",
    label: "Announcements",
    singular: "announcement",
    description: "News, notices and newsletters. Old posts are archived, never deleted.",
    roles: EDITORS,
    titleField: "title",
    columns: [
      { field: "published_on", label: "Date" },
      { field: "category", label: "Category" },
      { field: "status", label: "Status" },
    ],
    orderBy: { column: "published_on", ascending: false },
    publicPath: "/announcements/{slug}",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      slug(),
      { name: "published_on", label: "Publication date", type: "date", required: true, help: "The day the post was published, not the date of an event." },
      { name: "category", label: "Category", type: "select", required: true, options: opt(ANNOUNCEMENT_CATEGORY_LABELS) },
      { name: "status", label: "Status", type: "select", required: true, options: opt({ draft: "Draft (hidden)", published: "Published", archived: "Archived (visible, marked old)" }) },
      { name: "summary", label: "Summary", type: "textarea", required: true, wide: true },
      { name: "body", label: "Body", type: "markdown", required: true, wide: true },
      { name: "image_url", label: "Photo", type: "image" },
      { name: "image_alt", label: "Photo description (alt text)", type: "text" },
      { name: "links", label: "Links (one per line: Label | https://…)", type: "links", wide: true },
      { name: "event_slug", label: "Related event slug", type: "text" },
      { name: "featured", label: "Featured", type: "boolean" },
      { name: "is_newsletter", label: "This is a newsletter", type: "boolean" },
      { name: "legacy_slugs", label: "Old web addresses that should redirect here (one per line)", type: "lines", wide: true },
      { name: "legacy_url", label: "Original URL on the old site", type: "url" },
      { name: "needs_review", label: "Needs confirmation by the board", type: "boolean" },
      { name: "review_note", label: "What needs confirming", type: "textarea", wide: true },
    ],
  },
  {
    key: "events",
    table: "events",
    label: "Events & performances",
    singular: "event",
    description: "One list feeds the calendar, the home page and the performance archive. Past events archive themselves.",
    roles: EDITORS,
    titleField: "title",
    columns: [
      { field: "starts_at", label: "Starts" },
      { field: "event_type", label: "Type" },
      { field: "status", label: "Status" },
    ],
    orderBy: { column: "starts_at", ascending: false },
    publicPath: "/performances/{slug}",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      slug(),
      { name: "event_type", label: "Type", type: "select", required: true, options: opt({ concert: "Concert", rehearsal: "Rehearsal", meeting: "Meeting", class: "Class", other: "Other" }) },
      { name: "ensemble", label: "Ensemble", type: "text", required: true, help: "e.g. Chamber, Choir, Chamber + Choir" },
      { name: "status", label: "Status", type: "select", required: true, options: opt({ scheduled: "Scheduled", cancelled: "Cancelled", completed: "Completed" }) },
      { name: "starts_at", label: "Starts (Pacific time)", type: "datetime", required: true },
      { name: "ends_at", label: "Ends (Pacific time, optional)", type: "datetime" },
      { name: "date_approximate", label: "Date is approximate", type: "boolean", help: "Shows the label below instead of a precise date and time, and leaves the event out of calendar downloads." },
      { name: "date_label", label: "Label to show when approximate", type: "text", help: "e.g. “Spring 2027”" },
      { name: "call_time", label: "Musicians' call time", type: "text" },
      { name: "venue_name", label: "Venue", type: "text" },
      { name: "address", label: "Address", type: "text", wide: true },
      { name: "summary", label: "Summary", type: "textarea", required: true, wide: true },
      { name: "description", label: "Description", type: "markdown", blankAsEmpty: true, wide: true },
      { name: "program", label: "Program (one item per line; Markdown links allowed)", type: "lines", wide: true },
      { name: "schedule", label: "Rehearsal schedule (one per line)", type: "lines", wide: true },
      { name: "media", label: "Recordings & materials (one per line: Label | https://…)", type: "links", wide: true },
      { name: "beneficiary", label: "Beneficiary", type: "text" },
      { name: "community_impact", label: "Community impact", type: "textarea", wide: true },
      { name: "image_url", label: "Photo", type: "image" },
      { name: "image_alt", label: "Photo description (alt text)", type: "text" },
      { name: "legacy_slugs", label: "Old web addresses that should redirect here (one per line)", type: "lines", wide: true },
      ...review,
    ],
  },
  {
    key: "gallery",
    table: "gallery_items",
    label: "Gallery",
    singular: "photo",
    description: "Every photo needs a text description and a recorded permission status.",
    roles: EDITORS,
    titleField: "title",
    columns: [
      { field: "collection", label: "Collection" },
      { field: "permission_status", label: "Permission" },
    ],
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug(),
      { name: "image_url", label: "Photo", type: "image", required: true },
      { name: "alt_text", label: "Photo description (alt text)", type: "textarea", required: true, wide: true, help: "Required. Describe what is in the photo for people who cannot see it." },
      { name: "caption", label: "Caption", type: "text", blankAsEmpty: true, wide: true },
      { name: "collection", label: "Collection", type: "select", required: true, options: opt(Object.fromEntries(GALLERY_COLLECTIONS.map((c) => [c, GALLERY_COLLECTION_LABELS[c]]))) },
      {
        name: "permission_status",
        label: "Photo permission",
        type: "select",
        required: true,
        options: opt({ confirmed: "Permission confirmed", legacy_published: "Already public on the old site", pending: "Pending (hidden from the website)" }),
        help: "Photos of students need written permission. “Pending” photos are never shown.",
      },
      { name: "event_slug", label: "Related event slug", type: "text" },
      { name: "taken_on", label: "Date taken", type: "date" },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      ...review,
    ],
  },
  {
    key: "teams",
    table: "teams",
    label: "Teams",
    singular: "team",
    description: "Student and volunteer teams shown on the Leadership page.",
    roles: EDITORS,
    titleField: "name",
    columns: [{ field: "status", label: "Status" }],
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Team name", type: "text", required: true },
      slug(),
      { name: "status", label: "Status", type: "select", required: true, options: opt({ active: "Active", recruiting: "Recruiting", in_development: "In development", historical: "Historical" }) },
      { name: "summary", label: "Summary", type: "textarea", required: true, wide: true },
      { name: "responsibilities", label: "Responsibilities (one per line)", type: "lines", wide: true },
      { name: "opportunities", label: "How to get involved", type: "textarea", wide: true },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      ...review,
    ],
  },
  {
    key: "people",
    table: "people",
    label: "Board & team leads",
    singular: "person",
    description: "Adults listed on the Leadership page. Student names are not published without approval.",
    roles: EDITORS,
    titleField: "name",
    columns: [
      { field: "kind", label: "Kind" },
      { field: "title", label: "Title" },
    ],
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      slug(),
      { name: "kind", label: "Kind", type: "select", required: true, options: opt({ board: "Board member", team_lead: "Team lead" }) },
      { name: "title", label: "Title / role", type: "text", required: true },
      { name: "team_slug", label: "Team slug (for team leads)", type: "text" },
      { name: "bio", label: "Biography", type: "textarea", wide: true },
      { name: "photo_url", label: "Photo", type: "image" },
      { name: "photo_alt", label: "Photo description (alt text)", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      ...review,
    ],
  },
  {
    key: "impact",
    table: "impact_metrics",
    label: "Impact figures",
    singular: "impact figure",
    description: "A figure appears on the home page only when it is published, verified and not flagged for review.",
    roles: EDITORS,
    titleField: "label",
    columns: [
      { field: "value", label: "Value" },
      { field: "verified", label: "Verified" },
    ],
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "label", label: "Label", type: "text", required: true },
      slug(),
      { name: "value", label: "Value", type: "text", required: true, help: "e.g. 20 or $611" },
      { name: "caption", label: "Caption", type: "textarea", blankAsEmpty: true, wide: true },
      { name: "source", label: "Source", type: "text", help: "Where this number comes from." },
      { name: "as_of", label: "As of", type: "text", help: "e.g. 2025–26 season" },
      { name: "verified", label: "Verified by the board", type: "boolean" },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      ...review,
    ],
  },
  {
    key: "music",
    table: "music_items",
    label: "Music library",
    singular: "work",
    description: "Curated links to IMSLP. Never upload or copy sheet music here.",
    roles: MUSIC,
    titleField: "title",
    columns: [
      { field: "composer", label: "Composer" },
      { field: "license_status", label: "License" },
      { field: "review_status", label: "Review" },
    ],
    orderBy: { column: "composer", ascending: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      slug(),
      { name: "composer", label: "Composer", type: "text", required: true },
      { name: "arranger", label: "Arranger", type: "text" },
      { name: "instrumentation", label: "Instrumentation", type: "text", required: true, wide: true },
      { name: "ensemble_type", label: "Ensemble type", type: "text", required: true },
      { name: "period", label: "Period", type: "text", required: true, help: "Baroque, Classical, Romantic, 20th century …" },
      { name: "difficulty", label: "Difficulty", type: "select", options: opt({ beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" }), help: "Leave blank until a music director has verified it." },
      { name: "description", label: "Description", type: "textarea", required: true, wide: true },
      { name: "keywords", label: "Search keywords (one per line)", type: "lines", wide: true },
      { name: "imslp_url", label: "IMSLP page", type: "imslp", required: true, wide: true, help: "Must be an imslp.org page. NWCC links to IMSLP and never copies files." },
      { name: "full_score_url", label: "Full score link (IMSLP file page)", type: "imslp" },
      { name: "parts_url", label: "Parts link (IMSLP file page)", type: "imslp" },
      { name: "parts_note", label: "Parts note", type: "text", wide: true },
      {
        name: "license_status",
        label: "Composition license",
        type: "select",
        required: true,
        options: opt({ public_domain: "Public domain", creative_commons: "Creative Commons", uncertain: "Uncertain", unreviewed: "Not yet reviewed" }),
      },
      { name: "license_summary", label: "License notes", type: "textarea", required: true, wide: true },
      { name: "license_territory", label: "Territory / jurisdiction", type: "text", wide: true },
      { name: "review_status", label: "Review status", type: "select", required: true, options: opt({ unreviewed: "Not yet reviewed", verified: "Reviewed and verified", needs_attention: "Needs attention" }) },
      { name: "last_reviewed_on", label: "Date reviewed", type: "date" },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    key: "collections",
    table: "music_collections",
    label: "Music collections",
    singular: "collection",
    description: "Themed groups of library works, including “NWCC Current Repertoire”.",
    roles: MUSIC,
    titleField: "title",
    columns: [{ field: "is_current_repertoire", label: "Current repertoire" }],
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      slug(),
      { name: "description", label: "Description", type: "textarea", required: true, wide: true },
      { name: "item_slugs", label: "Works in this collection (one slug per line)", type: "lines", wide: true },
      { name: "is_current_repertoire", label: "This is the current-repertoire collection", type: "boolean" },
      { name: "sort_order", label: "Sort order", type: "number", required: true },
      { name: "published", label: "Published", type: "boolean" },
    ],
  },
  {
    key: "pages",
    table: "pages",
    label: "Pages",
    singular: "page",
    description: "Editable copy for About, Volunteer recognition, Privacy and Accessibility.",
    roles: EDITORS,
    titleField: "title",
    columns: [{ field: "slug", label: "Address" }],
    orderBy: { column: "slug", ascending: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", required: true, help: "about, service, privacy or accessibility" },
      { name: "summary", label: "Introduction", type: "textarea", required: true, wide: true },
      { name: "body", label: "Body", type: "markdown", required: true, wide: true },
      ...review,
    ],
  },
];

export const RESOURCE_MAP: Record<string, Resource> = Object.fromEntries(RESOURCES.map((r) => [r.key, r]));
export const ANNOUNCEMENT_CATEGORY_LIST = ANNOUNCEMENT_CATEGORIES;
