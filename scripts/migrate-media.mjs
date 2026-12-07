#!/usr/bin/env node
// Copies photographs that the migrated content still hosts on the legacy Wix CDN into your Supabase "media" bucket,
// so the new site no longer depends on the old one. It only touches images NWCC already published.
//
//   npm run migrate:media -- --dry-run   → list what would be copied
//   npm run migrate:media                → copy and rewrite the image URLs in the database
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (service role: run on your own machine only).
// Requires Node 22.18+.

import { createClient } from "@supabase/supabase-js";

const dryRun = process.argv.includes("--dry-run");
const WIX = "https://static.wixstatic.com/media/";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!dryRun && (!url || !key)) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env.local.");
  process.exit(1);
}

// Tables and the columns that can hold an image URL.
const targets = [
  ["programs", ["image_url"]],
  ["announcements", ["image_url"]],
  ["events", ["image_url"]],
  ["gallery_items", ["image_url"]],
  ["people", ["photo_url"]],
];

if (dryRun) {
  const { SEED } = await import("../src/lib/data/seed/index.ts");
  const urls = new Set();
  for (const [table, cols] of targets) for (const row of SEED[table]) for (const c of cols) if (row[c]?.startsWith(WIX)) urls.add(row[c]);
  console.log(`Would copy ${urls.size} image(s) from the legacy site:`);
  for (const u of urls) console.log(`  ${u}`);
  process.exit(0);
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const copied = new Map(); // legacy URL → new public URL
let errors = 0;

async function copy(legacyUrl) {
  if (copied.has(legacyUrl)) return copied.get(legacyUrl);
  const res = await fetch(legacyUrl);
  if (!res.ok) throw new Error(`download failed (${res.status})`);
  const type = res.headers.get("content-type")?.split(";")[0] ?? "";
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(type)) throw new Error(`unexpected content type ${type}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > 5 * 1024 * 1024) throw new Error("larger than 5 MB");
  const name = decodeURIComponent(new URL(legacyUrl).pathname.split("/").pop()).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/~mv2/, "");
  const path = `legacy/${name}`;
  const { error } = await sb.storage.from("media").upload(path, bytes, { contentType: type, upsert: true });
  if (error) throw new Error(error.message);
  const publicUrl = sb.storage.from("media").getPublicUrl(path).data.publicUrl;
  copied.set(legacyUrl, publicUrl);
  return publicUrl;
}

for (const [table, cols] of targets) {
  const { data, error } = await sb.from(table).select(`id,${cols.join(",")}`);
  if (error) {
    console.error(`✗ ${table}: ${error.message}`);
    errors++;
    continue;
  }
  for (const row of data ?? []) {
    for (const c of cols) {
      if (!row[c]?.startsWith(WIX)) continue;
      try {
        const next = await copy(row[c]);
        const { error: upErr } = await sb.from(table).update({ [c]: next }).eq("id", row.id);
        if (upErr) throw new Error(upErr.message);
        console.log(`✓ ${table}.${c} ${row.id}`);
      } catch (e) {
        errors++;
        console.error(`✗ ${table}.${c} ${row.id}: ${e.message}`);
      }
    }
  }
}
console.log(errors ? `\nFinished with ${errors} error(s). Re-run to retry; completed copies are kept.` : `\nDone. ${copied.size} image(s) copied.`);
process.exit(errors ? 1 : 0);
