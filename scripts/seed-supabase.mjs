#!/usr/bin/env node
// Loads the migrated legacy content and default site settings into your Supabase project.
//
//   npm run seed:supabase              → adds anything that is missing; never overwrites edits made in /admin
//   npm run seed:supabase -- --dry-run → shows what would be written, touches nothing
//   npm run seed:supabase -- --force   → OVERWRITES rows that already exist with the seed versions (asks first)
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local. The service-role key bypasses Row Level
// Security, so it is only ever used here, on your own machine. Never put it in Vercel or in client code.
// Requires Node 22.18+ (it loads the TypeScript seed files directly).

import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const force = args.has("--force");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env.local (see .env.example).");
  process.exit(1);
}

const { SEED } = await import("../src/lib/data/seed/index.ts");
const { SETTING_DEFS } = await import("../src/lib/settings/defs.ts");

console.log(`Target project: ${new URL(url).host}${dryRun ? "  (dry run)" : ""}`);
if (force && !dryRun) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question("--force will OVERWRITE existing rows (including edits made in /admin). Type OVERWRITE to continue: ");
  rl.close();
  if (answer.trim() !== "OVERWRITE") {
    console.log("Cancelled. Nothing was changed.");
    process.exit(0);
  }
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// Seed tables, all keyed by their unique slug. The preview-only `id` is dropped so the database assigns real UUIDs.
const tables = ["pages", "programs", "announcements", "events", "gallery_items", "teams", "people", "impact_metrics", "music_items", "music_collections"];

let failed = false;
for (const table of tables) {
  const rows = SEED[table].map(({ id: _preview, ...row }) => row);
  if (dryRun) {
    console.log(`  ${table}: ${rows.length} rows`);
    continue;
  }
  const { error } = await sb.from(table).upsert(rows, { onConflict: "slug", ignoreDuplicates: !force });
  if (error) {
    failed = true;
    console.error(`  ✗ ${table}: ${error.message}`);
  } else {
    console.log(`  ✓ ${table}: ${rows.length} rows ${force ? "written" : "ensured (existing rows kept)"}`);
  }
}

const settings = SETTING_DEFS.map((d) => ({
  key: d.key,
  value: d.default,
  is_public: d.public !== false,
  needs_review: Boolean(d.review),
  review_note: d.review ? (d.reviewNote ?? null) : null,
}));
if (dryRun) {
  console.log(`  site_settings: ${settings.length} rows`);
} else {
  const { error } = await sb.from("site_settings").upsert(settings, { onConflict: "key", ignoreDuplicates: !force });
  if (error) {
    failed = true;
    console.error(`  ✗ site_settings: ${error.message}`);
  } else {
    console.log(`  ✓ site_settings: ${settings.length} rows ${force ? "written" : "ensured (existing values kept)"}`);
  }
}

console.log(failed ? "\nFinished with errors. Fix the messages above and run it again; it is safe to repeat." : "\nDone. Open /admin → Dashboard to see what still needs confirming.");
process.exit(failed ? 1 : 0);
