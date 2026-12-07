"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/actions/types";
import { isSupabaseConfigured } from "@/lib/env";
import { lookupUniversity } from "@/lib/geo/universities";
import { rateLimited } from "@/lib/security/spam";
import { SETTING_DEFS } from "@/lib/settings/defs";
import { serverClient } from "@/lib/supabase/server";
import { normalizeSlug } from "@/lib/utils";
import { pacificLocalToIso } from "@/lib/utils/dates";
import { requireStaff, type Staff } from "./auth";
import { RESOURCE_MAP, type Field, type Resource } from "./resources";

const PREVIEW: FormState = { status: "preview", message: "Development preview: nothing was saved. Connect Supabase (see the setup guide) to edit content." };
const FAIL: FormState = { status: "error", message: "The change could not be saved. Please try again, or ask an administrator to check the logs." };
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function refreshSite() {
  revalidatePath("/", "layout");
}

// ── Sign in / out ────────────────────────────────────────────────
export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { status: "error", message: "Sign-in needs Supabase, which is not configured on this site yet." };
  if (await rateLimited("admin-login")) return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { status: "error", message: "Enter your email and password.", values: { email } };
  const sb = await serverClient();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { status: "error", message: "That email and password were not recognized.", values: { email } };
  redirect("/admin");
}

export async function signOutAction() {
  if (isSupabaseConfigured) {
    const sb = await serverClient();
    await sb.auth.signOut();
  }
  redirect("/admin/login");
}

// ── Field parsing ────────────────────────────────────────────────
const isHttp = (u: string) => /^https?:\/\/[^\s]+$/i.test(u);
const isHttpOrRelative = (u: string) => isHttp(u) || /^\/(?!\/)[^\s]*$/.test(u);

type Parsed = { ok: true; value: unknown } | { ok: false; error: string };

async function uploadImage(staff: Staff, resource: Resource, file: File): Promise<{ url?: string; error?: string }> {
  if (staff.mode !== "live") return { error: "Uploads need Supabase." };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Photos must be JPEG, PNG, WebP or AVIF." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "That photo is larger than 5 MB. Please resize it and try again." };
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const base = normalizeSlug(file.name.replace(/\.[^.]+$/, "")) || "photo";
  const path = `${resource.key}/${Date.now()}-${base}.${ext}`;
  const sb = await serverClient();
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: "The photo could not be uploaded." };
  return { url: sb.storage.from("media").getPublicUrl(path).data.publicUrl };
}

async function parseField(f: Field, fd: FormData, staff: Staff, resource: Resource): Promise<Parsed> {
  const raw = fd.get(f.name);
  const text = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
  const blank = (): Parsed => (f.required ? { ok: false, error: `${f.label} is required.` } : { ok: true, value: f.blankAsEmpty ? "" : f.type === "number" ? null : null });

  switch (f.type) {
    case "boolean":
      return { ok: true, value: raw === "on" };
    case "lines": {
      const items = text.split("\n").map((l) => l.trim()).filter(Boolean);
      return f.required && items.length === 0 ? { ok: false, error: `${f.label} is required.` } : { ok: true, value: items };
    }
    case "links": {
      const items: { label: string; url: string }[] = [];
      for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
        const [label, ...rest] = line.split("|");
        const url = rest.join("|").trim();
        if (!label.trim() || !isHttpOrRelative(url)) return { ok: false, error: `Each line of “${f.label}” must look like: Label | https://example.org` };
        items.push({ label: label.trim(), url });
      }
      return { ok: true, value: items };
    }
    case "number": {
      if (!text) return blank();
      const n = Number(text);
      return Number.isFinite(n) ? { ok: true, value: n } : { ok: false, error: `${f.label} must be a number.` };
    }
    case "date": {
      if (!text) return blank();
      return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? { ok: true, value: text } : { ok: false, error: `${f.label} must be a valid date.` };
    }
    case "datetime": {
      if (!text) return blank();
      const iso = pacificLocalToIso(text);
      return iso ? { ok: true, value: iso } : { ok: false, error: `${f.label} must be a valid date and time.` };
    }
    case "email":
      if (!text) return blank();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? { ok: true, value: text } : { ok: false, error: `${f.label} must be an email address.` };
    case "url":
      if (!text) return blank();
      return isHttpOrRelative(text) ? { ok: true, value: text } : { ok: false, error: `${f.label} must start with https://` };
    case "imslp": {
      if (!text) return blank();
      try {
        const u = new URL(text);
        const ok = u.protocol === "https:" && (u.hostname === "imslp.org" || u.hostname.endsWith(".imslp.org"));
        return ok ? { ok: true, value: text } : { ok: false, error: `${f.label} must be an https://imslp.org link.` };
      } catch {
        return { ok: false, error: `${f.label} must be an https://imslp.org link.` };
      }
    }
    case "image": {
      const file = fd.get(`file__${f.name}`);
      if (file instanceof File && file.size > 0) {
        const up = await uploadImage(staff, resource, file);
        if (up.error || !up.url) return { ok: false, error: up.error ?? "Upload failed." };
        return { ok: true, value: up.url };
      }
      if (!text) return blank();
      return isHttpOrRelative(text) ? { ok: true, value: text } : { ok: false, error: `${f.label} must be a web address starting with https://` };
    }
    case "select": {
      if (!text) return blank();
      return f.options?.some((o) => o.value === text) ? { ok: true, value: text } : { ok: false, error: `Choose a valid option for ${f.label}.` };
    }
    default: // text, textarea, markdown
      if (!text) return blank();
      return { ok: true, value: text };
  }
}

// ── Save / delete a record ───────────────────────────────────────
export async function saveRecordAction(resourceKey: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const resource = RESOURCE_MAP[resourceKey];
  if (!resource) return FAIL;
  const staff = await requireStaff(resource.roles);
  if (staff.mode === "preview") return PREVIEW;

  const record: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const f of resource.fields) {
    const p = await parseField(f, formData, staff, resource);
    if (p.ok) record[f.name] = p.value;
    else errors[f.name] = p.error;
  }

  // Slug: derive from the title when blank; always normalize.
  if (resource.fields.some((f) => f.name === "slug")) {
    const source = String(record.slug || record[resource.titleField] || "");
    const slug = normalizeSlug(source);
    if (!slug) errors.slug = "A URL slug is required.";
    record.slug = slug;
  }
  if (record.event_type !== undefined && record.starts_at && record.ends_at && String(record.ends_at) <= String(record.starts_at)) {
    errors.ends_at = "The end time must be after the start time.";
  }
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: errors };
  }

  const sb = await serverClient();
  let savedId = id;
  if (id) {
    const { error } = await sb.from(resource.table).update(record).eq("id", id);
    if (error) return handleDbError(error, resource);
  } else {
    const { data, error } = await sb.from(resource.table).insert(record).select("id").single();
    if (error) return handleDbError(error, resource);
    savedId = (data as { id: string }).id;
  }
  refreshSite();
  if (!id) redirect(`/admin/content/${resource.key}/${savedId}?created=1`);
  return { status: "success", message: "Saved. The public site will show this within a few minutes." };
}

function handleDbError(error: { code?: string; message: string }, resource: Resource): FormState {
  console.error(`[admin:${resource.key}]`, error.message);
  if (error.code === "23505") return { status: "error", message: "That URL slug is already used by another item.", fieldErrors: { slug: "That URL slug is already in use." } };
  if (error.code === "42501") return { status: "error", message: "Your role does not allow this change." };
  return FAIL;
}

export async function deleteRecordAction(resourceKey: string, id: string, _formData: FormData) {
  const resource = RESOURCE_MAP[resourceKey];
  if (!resource) redirect("/admin");
  const staff = await requireStaff(resource.roles);
  if (staff.mode === "preview") redirect(`/admin/content/${resource.key}`);
  const sb = await serverClient();
  const { error } = await sb.from(resource.table).delete().eq("id", id);
  if (error) console.error(`[admin:${resource.key}] delete failed`, error.message);
  refreshSite();
  redirect(`/admin/content/${resource.key}?deleted=${error ? 0 : 1}`);
}

// ── Settings ─────────────────────────────────────────────────────
export async function saveSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireStaff(["admin"]);
  if (staff.mode === "preview") return PREVIEW;

  const rows: { key: string; value: unknown; is_public: boolean; needs_review: boolean; review_note: string | null }[] = [];
  const errors: Record<string, string> = {};
  for (const def of SETTING_DEFS) {
    const raw = formData.get(def.key);
    const text = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
    let value: unknown;
    if (def.type === "boolean") value = raw === "on";
    else if (def.type === "lines") value = text.split("\n").map((l) => l.trim()).filter(Boolean);
    else value = text || null;

    if (typeof value === "string") {
      if (def.type === "url" && !isHttpOrRelative(value)) errors[def.key] = `${def.label} must start with https://`;
      if (def.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[def.key] = `${def.label} must be an email address.`;
      if (def.type === "select" && !def.options?.some((o) => o.value === value)) errors[def.key] = `Choose a valid option for ${def.label}.`;
    }
    if (def.key === "donation.zelle_qr_verified" && value === true && !formData.get("donation.zelle_qr_url")) {
      errors["donation.zelle_qr_verified"] = "Add the QR code image before marking it verified.";
    }
    const confirmed = formData.get(`confirm__${def.key}`) === "on";
    rows.push({
      key: def.key,
      value,
      is_public: def.public !== false,
      needs_review: Boolean(def.review) && !confirmed,
      review_note: def.review ? (def.reviewNote ?? null) : null,
    });
  }
  if (Object.keys(errors).length > 0) return { status: "error", message: "Please fix the highlighted settings.", fieldErrors: errors };

  const sb = await serverClient();
  const { error } = await sb.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) {
    console.error("[admin:settings]", error.message);
    return FAIL;
  }
  refreshSite();
  return { status: "success", message: "Settings saved." };
}

// ── Alumni moderation ────────────────────────────────────────────
export async function alumniDecisionAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireStaff(["admin"]);
  if (staff.mode === "preview") return PREVIEW;

  const status = String(formData.get("status") ?? "");
  if (!["pending", "approved", "rejected", "removed"].includes(status)) return { status: "error", message: "Choose a decision." };
  const get = (k: string) => {
    const v = String(formData.get(k) ?? "").trim();
    return v === "" ? null : v;
  };
  const university = get("university");
  const displayName = get("display_name");
  if (!university || !displayName) return { status: "error", message: "A display name and university are required." };

  let lat = get("university_lat") === null ? null : Number(get("university_lat"));
  let lng = get("university_lng") === null ? null : Number(get("university_lng"));
  if ((lat !== null && (!Number.isFinite(lat) || Math.abs(lat) > 90)) || (lng !== null && (!Number.isFinite(lng) || Math.abs(lng) > 180))) {
    return { status: "error", message: "Latitude and longitude must be valid numbers." };
  }
  if ((lat === null || lng === null) && status === "approved") {
    const known = lookupUniversity(university);
    if (known) {
      lat = known.lat;
      lng = known.lng;
    }
  }
  const year = get("graduation_year") === null ? null : Number(get("graduation_year"));
  if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2100)) return { status: "error", message: "Graduation year must be between 1990 and 2100." };

  const sb = await serverClient();
  const { error } = await sb
    .from("alumni_profiles")
    .update({
      status,
      display_name: displayName,
      university,
      university_lat: lat === null ? null : Math.round(lat * 100) / 100,
      university_lng: lng === null ? null : Math.round(lng * 100) / 100,
      graduation_year: year,
      major: get("major"),
      career_field: get("career_field"),
      metro_area: get("metro_area"),
      nwcc_participation: get("nwcc_participation"),
      reflection: get("reflection"),
      admin_notes: get("admin_notes"),
      removal_requested: status === "removed" ? false : formData.get("removal_requested") === "on",
    })
    .eq("id", id);
  if (error) {
    console.error("[admin:alumni]", error.message);
    return FAIL;
  }
  refreshSite();
  return { status: "success", message: status === "approved" ? "Approved. The profile is now public." : "Saved." };
}

// ── Inbox ────────────────────────────────────────────────────────
export async function inquiryStatusAction(id: string, status: "new" | "read" | "archived", _formData: FormData) {
  const staff = await requireStaff(["admin"]);
  if (staff.mode === "preview") return;
  const sb = await serverClient();
  const { error } = await sb.from("inquiries").update({ status }).eq("id", id);
  if (error) console.error("[admin:inquiry]", error.message);
  revalidatePath("/admin/inbox");
}
