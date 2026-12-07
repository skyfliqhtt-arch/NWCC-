// Central, editable site configuration.
// One list drives: the seed data, the admin "Site settings" form, and typed access on the public site.
// Anything the organization has not confirmed is flagged `review: true` and surfaces on the admin
// dashboard's "To confirm" list instead of being guessed.

export type SettingType = "text" | "textarea" | "url" | "email" | "boolean" | "select" | "lines";

export interface SettingDef {
  key: string;
  label: string;
  group: string;
  type: SettingType;
  help?: string;
  options?: { value: string; label: string }[];
  default: string | boolean | string[] | null;
  /** false = only visible to signed-in editors (never sent to the public site) */
  public?: boolean;
  /** flag for administrator confirmation */
  review?: boolean;
  reviewNote?: string;
}

export const SETTING_DEFS: SettingDef[] = [
  // ── Organization ──────────────────────────────────────────────
  { key: "org.name", label: "Organization name", group: "Organization", type: "text", default: "Northwest Collaborative Center" },
  { key: "org.short_name", label: "Short name", group: "Organization", type: "text", default: "NWCC" },
  { key: "org.tagline", label: "Tagline", group: "Organization", type: "text", default: "We Bring Music and Education to All" },
  {
    key: "org.ein", label: "Federal EIN", group: "Organization", type: "text", default: null, review: true,
    reviewNote: "Not published on the old site. Treasurer to supply the EIN for the footer and donation page.",
    help: "Shown in the footer and on the Donate page once entered. Leave blank to hide.",
  },
  {
    key: "org.status_line", label: "Nonprofit status line", group: "Organization", type: "text",
    default: "Northwest Collaborative Center is an all-volunteer 501(c)(3) nonprofit organization.",
  },

  // ── Contact & venues ──────────────────────────────────────────
  { key: "contact.email", label: "General contact email", group: "Contact & venues", type: "email", default: "admin@northwest-cc.org" },
  {
    key: "contact.secondary_email", label: "Additional contact email", group: "Contact & venues", type: "email",
    default: "northwestcc.hyun@gmail.com", review: true,
    reviewNote: "Listed on the old site and announcements. Confirm which address families should use for what (education questions vs. general).",
  },
  { key: "contact.secondary_email_label", label: "Additional email — who is it for?", group: "Contact & venues", type: "text", default: "Education Director" , review: true, reviewNote: "Label assumed from announcements (Jeongwon Hyun, Education Director). Please confirm."},
  { key: "contact.phone", label: "Office phone", group: "Contact & venues", type: "text", default: "(206) 349-6421" },
  {
    key: "venue.rehearsal.name", label: "Rehearsal venue name", group: "Contact & venues", type: "text",
    default: "Kirkland Central Church", review: true,
    reviewNote: "The venue appears as 'Kirkland Covenant Church' (2025–26 pages), 'Kirkland Central Church' (2026–27 announcement) and 'The Korean Kirkland Covenant Church' (June 2025). Confirm the official name.",
  },
  { key: "venue.rehearsal.address", label: "Rehearsal venue address", group: "Contact & venues", type: "text", default: "14220 Juanita Woodinville Way NE, Kirkland, WA 98034", review: true, reviewNote: "Confirm before launch." },
  { key: "office.address", label: "Administrative office address", group: "Contact & venues", type: "text", default: "741 15th Way SW, Edmonds, WA 98020", review: true, reviewNote: "Confirm before launch." },
  { key: "contact.service_area", label: "Service area", group: "Contact & venues", type: "text", default: "We serve local communities in the Bellevue, Kirkland and Seattle areas of Washington." },

  // ── Registration ──────────────────────────────────────────────
  {
    key: "registration.official_url", label: "Official registration form URL", group: "Registration", type: "url",
    default: "https://forms.gle/5VMaoBipV2Zfk9Tr8", review: true,
    reviewNote: "THREE different form links exist (see 'Candidate registration URLs'). The old Registration page's form is retained until the board confirms which one is official for the current season. Do not change silently.",
    help: "Every 'Register' button on the site uses this one field.",
  },
  {
    key: "registration.candidate_urls", label: "Candidate registration URLs (for review)", group: "Registration", type: "lines", public: false, review: true,
    default: [
      "https://forms.gle/5VMaoBipV2Zfk9Tr8 — old Registration page (labelled 'Chamber and Choir registration combined')",
      "https://forms.gle/eT4SbYXfSbLhD5Rk7 — 2026–27 season announcement, 'NWCC 2026–27 Registration Form'",
      "https://forms.gle/jJy4vAxtQS5sAXnn7 — second link reported in the 2026–27 announcement",
    ],
    reviewNote: "Internal list only — never shown to visitors.",
    help: "Admin-only reference list. Copy the confirmed one into the official URL above.",
  },
  {
    key: "registration.status", label: "Registration status", group: "Registration", type: "select", default: "unconfirmed",
    options: [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
      { value: "unconfirmed", label: "Not yet confirmed" },
    ],
  },
  { key: "registration.season_label", label: "Season label", group: "Registration", type: "text", default: "2026–27" },
  { key: "registration.public_note", label: "Note shown on the Join page", group: "Registration", type: "textarea", default: null, help: "Optional, e.g. deadlines or a waitlist notice." },

  // ── Donations ─────────────────────────────────────────────────
  { key: "donation.zelle_qr_url", label: "Zelle QR code image", group: "Donations", type: "url", default: null, review: true,
    reviewNote: "NOT migrated. The November 2025 newsletter announced a NEW bank account and QR code. The treasurer must verify the current QR before it is published.",
    help: "Upload via Media or paste a URL. The QR code only appears on the site when 'verified' below is ticked." },
  { key: "donation.zelle_qr_verified", label: "Treasurer has verified the QR code", group: "Donations", type: "boolean", default: false },
  { key: "donation.zelle_recipient", label: "Zelle recipient (email or phone) — text alternative to the QR", group: "Donations", type: "text", default: null, review: true, reviewNote: "Needed so people who cannot scan a QR code can still give. Treasurer to supply." },
  { key: "donation.check_payee", label: "Checks payable to", group: "Donations", type: "text", default: "Northwest Collaborative Center", help: "From the June 2025 announcement." },
  { key: "donation.other_url", label: "Other verified donation link (optional)", group: "Donations", type: "url", default: null, help: "E.g. a card-donation page once the board sets one up. Leave blank until it exists." },
  {
    key: "donation.receipts_note", label: "Receipts information", group: "Donations", type: "textarea",
    default: "Donation receipts are available on request — email us with the donor's name, mailing address and email address and we will send one. Contributions may qualify for tax benefits; please consult a tax adviser.",
    review: true, reviewNote: "Paraphrased from the April 2025 announcement. Confirm wording with the treasurer.",
  },

  // ── Social & mailing list ─────────────────────────────────────
  { key: "social.youtube", label: "YouTube channel URL", group: "Social & mailing list", type: "url", default: null, review: true, reviewNote: "A parent launched an NWCC YouTube channel (June 2025 announcement) but no channel URL was published. Add it here." },
  { key: "social.instagram", label: "Instagram URL", group: "Social & mailing list", type: "url", default: null },
  { key: "social.facebook", label: "Facebook URL", group: "Social & mailing list", type: "url", default: null },
  {
    key: "mailing.consent_text", label: "Mailing-list consent wording", group: "Social & mailing list", type: "textarea",
    default: "I agree to receive occasional email updates from Northwest Collaborative Center. I can unsubscribe at any time.",
  },
];

export const SETTING_DEF_MAP: Record<string, SettingDef> = Object.fromEntries(SETTING_DEFS.map((d) => [d.key, d]));
