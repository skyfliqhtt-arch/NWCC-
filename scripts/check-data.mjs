#!/usr/bin/env node
// Static integrity checks for the seed content and the schema. Run before every deploy: `npm run check:data`.
// Exits non-zero when something would publish broken, private or unsafe content.

import { readFileSync } from "node:fs";

const { SEED } = await import("../src/lib/data/seed/index.ts");
const { SETTING_DEFS } = await import("../src/lib/settings/defs.ts");
const { RESOURCES } = await import("../src/lib/admin/resources.ts");

const problems = [];
const warnings = [];
const fail = (m) => problems.push(m);
const warn = (m) => warnings.push(m);

// 1. Unique slugs per table, and no slug collisions with another record's legacy slugs.
for (const [table, rows] of Object.entries(SEED)) {
  const seen = new Set();
  for (const r of rows) {
    if (seen.has(r.slug)) fail(`${table}: duplicate slug "${r.slug}"`);
    seen.add(r.slug);
  }
  const legacy = new Map();
  for (const r of rows) for (const s of r.legacy_slugs ?? []) legacy.set(s, r.slug);
  for (const [s, owner] of legacy) if (seen.has(s) && s !== owner) fail(`${table}: legacy slug "${s}" collides with another record's slug`);
}

// 2. Photos: every image needs alt text; gallery needs a permission status.
for (const g of SEED.gallery_items) {
  if (!g.alt_text?.trim()) fail(`gallery_items "${g.slug}": missing alt_text`);
  if (!["confirmed", "legacy_published", "pending"].includes(g.permission_status)) fail(`gallery_items "${g.slug}": bad permission_status`);
}
for (const [table, rows] of Object.entries(SEED)) {
  for (const r of rows) {
    const url = r.image_url ?? r.photo_url;
    const alt = r.image_alt ?? r.photo_alt;
    if (url && !alt?.trim() && table !== "gallery_items") fail(`${table} "${r.slug}": image without alt text`);
  }
}

// 3. Music library: IMSLP links only; never a hosted score file.
for (const m of SEED.music_items) {
  for (const f of ["imslp_url", "full_score_url", "parts_url"]) {
    if (m[f] && !/^https:\/\/([a-z0-9-]+\.)?imslp\.org\//i.test(m[f])) fail(`music_items "${m.slug}": ${f} is not an imslp.org link`);
    if (m[f] && /\.(pdf|mid|mp3)(\?|$)/i.test(m[f])) fail(`music_items "${m.slug}": ${f} points straight at a file`);
  }
  if (m.license_status === "public_domain" && m.review_status === "verified" && !m.last_reviewed_on) warn(`music_items "${m.slug}": verified without a review date`);
}
const musicSlugs = new Set(SEED.music_items.map((m) => m.slug));
for (const c of SEED.music_collections) for (const s of c.item_slugs) if (!musicSlugs.has(s)) fail(`music_collections "${c.slug}": unknown work "${s}"`);

// 4. Privacy: no personal phone numbers or personal email addresses in public copy.
const allowedEmails = new Set(SETTING_DEFS.filter((d) => d.type === "email").map((d) => String(d.default)));
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const phoneRe = /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
const officePhone = String(SETTING_DEFS.find((d) => d.key === "contact.phone")?.default ?? "");
for (const [table, rows] of Object.entries(SEED)) {
  for (const r of rows) {
    const text = JSON.stringify(r);
    for (const e of text.match(emailRe) ?? []) if (!allowedEmails.has(e.toLowerCase()) && !allowedEmails.has(e)) fail(`${table} "${r.slug}": email address ${e} is not one of the organization's settings`);
    for (const p of text.match(phoneRe) ?? []) if (!officePhone.includes(p.replace(/[^\d]/g, "").slice(-4)) ) fail(`${table} "${r.slug}": phone number ${p} found in public content`);
  }
}

// 5. Registration: only the settings field may hold a form URL (so there is one place to change it).
for (const [table, rows] of Object.entries(SEED)) {
  for (const r of rows) {
    const { review_note: _internal, ...publicFields } = r; // review notes are staff-only and may record the conflicting links
    const urls = JSON.stringify(publicFields).match(/https?:\/\/(forms\.gle|docs\.google\.com\/forms)[^"\s)\\]*/g) ?? [];
    for (const u of urls) fail(`${table} "${r.slug}": contains a registration form link (${u}); use the registration.official_url setting`);
  }
}

// 6. Impact numbers: never published unless sourced.
for (const m of SEED.impact_metrics) if (m.published && !m.needs_review && !m.source) fail(`impact_metrics "${m.slug}": published without a source`);

// 7. Events: valid dates; approximate dates carry a label.
for (const e of SEED.events) {
  if (Number.isNaN(Date.parse(e.starts_at))) fail(`events "${e.slug}": bad starts_at`);
  if (e.date_approximate && !e.date_label) fail(`events "${e.slug}": approximate date without a label`);
  if (e.ends_at && Date.parse(e.ends_at) <= Date.parse(e.starts_at)) fail(`events "${e.slug}": ends before it starts`);
}

// 8. Admin field names must exist as columns in the migration, so a save can never hit an unknown column.
const sql = readFileSync(new URL("../supabase/migrations/0001_init.sql", import.meta.url), "utf8");
for (const r of RESOURCES) {
  const m = sql.match(new RegExp(`create table public\\.${r.table} \\(([\\s\\S]*?)\\n\\);`));
  if (!m) {
    fail(`schema: table ${r.table} not found in the migration`);
    continue;
  }
  const columns = new Set([...m[1].matchAll(/^\s{2}([a-z_]+)\s/gm)].map((x) => x[1]));
  for (const f of r.fields) if (!columns.has(f.name)) fail(`admin "${r.key}": field "${f.name}" is not a column of ${r.table}`);
}

// 8b. Every seed field must be a real column, so seeding and public reads can never hit an unknown column.
for (const [table, rows] of Object.entries(SEED)) {
  const m = sql.match(new RegExp(`create table public\\.${table} \\(([\\s\\S]*?)\\n\\);`));
  if (!m) {
    fail(`schema: table ${table} not found in the migration`);
    continue;
  }
  const columns = new Set([...m[1].matchAll(/^\s{2}([a-z_]+)\s/gm)].map((x) => x[1]));
  const keys = new Set(rows.flatMap((r) => Object.keys(r)));
  keys.delete("id");
  for (const k of keys) if (!columns.has(k)) fail(`seed "${table}": field "${k}" is not a column of the table`);
}

// 9. Settings: unique keys.
const keys = new Set();
for (const d of SETTING_DEFS) {
  if (keys.has(d.key)) fail(`settings: duplicate key ${d.key}`);
  keys.add(d.key);
}
if (SETTING_DEFS.find((d) => d.key === "donation.zelle_qr_verified")?.default !== false) fail("settings: the Zelle QR must default to NOT verified");

for (const w of warnings) console.warn(`warning: ${w}`);
if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"} found:\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
const counts = Object.entries(SEED).map(([t, r]) => `${r.length} ${t.replace(/_/g, " ")}`).join(", ");
console.log(`✓ Data checks passed (${counts}).`);
