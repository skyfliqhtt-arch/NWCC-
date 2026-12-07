import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import { SEED, type SeedTable } from "@/lib/data/seed";
import { SETTING_DEFS } from "@/lib/settings/defs";
import { serverClient } from "@/lib/supabase/server";
import type { AlumniSubmission, Inquiry, MailingListEntry, SettingValue } from "@/types";
import { RESOURCES, type Resource } from "./resources";

export type Row = Record<string, unknown> & { id: string };

function seedRows(table: string): Row[] {
  return ((SEED as Record<string, unknown>)[table as SeedTable] as Row[] | undefined) ?? [];
}

function sortRows(rows: Row[], column: string, ascending: boolean): Row[] {
  return rows.slice().sort((a, b) => {
    const av = String(a[column] ?? "");
    const bv = String(b[column] ?? "");
    const num = typeof a[column] === "number" && typeof b[column] === "number";
    const cmp = num ? (a[column] as number) - (b[column] as number) : av.localeCompare(bv);
    return ascending ? cmp : -cmp;
  });
}

export async function adminList(resource: Resource): Promise<Row[]> {
  if (!isSupabaseConfigured) return sortRows(seedRows(resource.table), resource.orderBy.column, resource.orderBy.ascending);
  const sb = await serverClient();
  const { data, error } = await sb.from(resource.table).select("*").order(resource.orderBy.column, { ascending: resource.orderBy.ascending });
  if (error) throw new Error(`Could not load ${resource.table}: ${error.message}`);
  return (data ?? []) as Row[];
}

export async function adminGet(resource: Resource, id: string): Promise<Row | null> {
  if (!isSupabaseConfigured) return seedRows(resource.table).find((r) => r.id === id) ?? null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sb = await serverClient();
  const { data, error } = await sb.from(resource.table).select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load record: ${error.message}`);
  return (data as Row | null) ?? null;
}

// ── Settings ─────────────────────────────────────────────────────
export type AdminSetting = { value: SettingValue; needsReview: boolean };

export async function adminSettings(): Promise<Record<string, AdminSetting>> {
  const out: Record<string, AdminSetting> = Object.fromEntries(SETTING_DEFS.map((d) => [d.key, { value: d.default, needsReview: Boolean(d.review) }]));
  if (!isSupabaseConfigured) return out;
  const sb = await serverClient();
  const { data, error } = await sb.from("site_settings").select("key,value,needs_review");
  if (error) throw new Error(`Could not load settings: ${error.message}`);
  for (const row of data ?? []) {
    if (out[row.key as string]) out[row.key as string] = { value: row.value as SettingValue, needsReview: Boolean(row.needs_review) };
  }
  return out;
}

// ── Alumni, inbox ────────────────────────────────────────────────
export async function adminAlumni(): Promise<AlumniSubmission[]> {
  if (!isSupabaseConfigured) return [];
  const sb = await serverClient();
  const { data, error } = await sb.from("alumni_profiles").select("*").order("submitted_at", { ascending: false });
  if (error) throw new Error(`Could not load alumni: ${error.message}`);
  return (data ?? []).map((a) => ({
    ...a,
    university_lat: a.university_lat === null ? null : Number(a.university_lat),
    university_lng: a.university_lng === null ? null : Number(a.university_lng),
  })) as AlumniSubmission[];
}

export async function adminInquiries(): Promise<Inquiry[]> {
  if (!isSupabaseConfigured) return [];
  const sb = await serverClient();
  const { data, error } = await sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Could not load inquiries: ${error.message}`);
  return (data ?? []) as Inquiry[];
}

export async function adminMailingList(): Promise<MailingListEntry[]> {
  if (!isSupabaseConfigured) return [];
  const sb = await serverClient();
  const { data, error } = await sb.from("mailing_list").select("*").order("subscribed_at", { ascending: false });
  if (error) throw new Error(`Could not load the mailing list: ${error.message}`);
  return (data ?? []) as MailingListEntry[];
}

// ── Dashboard ────────────────────────────────────────────────────
export type Flagged = { kind: "record" | "setting"; label: string; note: string; href: string; group: string };

export async function dashboard() {
  const flagged: Flagged[] = [];

  const settings = await adminSettings();
  for (const def of SETTING_DEFS) {
    if (def.review && settings[def.key]?.needsReview) {
      flagged.push({ kind: "setting", label: def.label, note: def.reviewNote ?? "Needs confirmation.", href: `/admin/settings#${def.key}`, group: "Site settings" });
    }
  }

  const counts: { label: string; count: number; href: string }[] = [];
  for (const r of RESOURCES) {
    const rows = await adminList(r);
    counts.push({ label: r.label, count: rows.length, href: `/admin/content/${r.key}` });
    for (const row of rows) {
      if (row.needs_review === true) {
        flagged.push({
          kind: "record",
          label: String(row[r.titleField] ?? row.slug ?? "Untitled"),
          note: String(row.review_note ?? "Needs confirmation."),
          href: `/admin/content/${r.key}/${row.id}`,
          group: r.label,
        });
      }
    }
  }

  const [alumni, inquiries] = await Promise.all([adminAlumni(), adminInquiries()]);
  return {
    counts,
    flagged,
    pendingAlumni: alumni.filter((a) => a.status === "pending").length,
    newInquiries: inquiries.filter((i) => i.status === "new").length,
  };
}
