"use server";

import type { z } from "zod";
import { getSettings, str } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { lookupUniversity } from "@/lib/geo/universities";
import { checkSpamFields, rateLimited } from "@/lib/security/spam";
import { publicClient } from "@/lib/supabase/public";
import {
  ALUMNI_CONSENT_TEXT,
  alumniChangeSchema,
  alumniSchema,
  contactSchema,
  fieldErrors,
  mailingListSchema,
  performSchema,
} from "@/lib/validation/schemas";
import type { FormState } from "./types";

const PREVIEW_MESSAGE =
  "Thanks — your entries look valid, but this website is not yet set up to receive messages, so nothing was stored or sent. Please email admin@northwest-cc.org instead.";
const GENERIC_ERROR = "Something went wrong on our side and your message wasn't saved. Please try again, or email admin@northwest-cc.org.";

async function run<S extends z.ZodType>(opts: {
  formData: FormData;
  bucket: string;
  schema: S;
  success: string;
  store: (data: z.output<S>) => Promise<{ error?: string }>;
}): Promise<FormState> {
  const { formData, bucket, schema, success, store } = opts;

  const spam = checkSpamFields(formData);
  if (spam === "bot") return { status: "success", message: success }; // silently drop bots
  if (spam === "too-fast") return { status: "error", message: "That was very quick — please take a moment and submit again." };
  if (await rateLimited(bucket)) {
    return { status: "error", message: "Too many submissions from your connection. Please wait a few minutes and try again." };
  }

  const raw = Object.fromEntries(formData);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const values: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) if (typeof v === "string" && !k.startsWith("_")) values[k] = v;
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: fieldErrors(parsed.error),
      values,
    };
  }

  if (!isSupabaseConfigured) return { status: "preview", message: PREVIEW_MESSAGE };

  try {
    const { error } = await store(parsed.data);
    if (error) {
      console.error(`[${bucket}] store failed:`, error);
      return { status: "error", message: GENERIC_ERROR };
    }
  } catch (e) {
    console.error(`[${bucket}] unexpected error:`, e);
    return { status: "error", message: GENERIC_ERROR };
  }
  return { status: "success", message: success };
}

export async function subscribeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return run({
    formData,
    bucket: "mailing-list",
    schema: mailingListSchema,
    success: "You're on the list. Thank you!",
    store: async (d) => {
      const settings = await getSettings();
      const consentText = str(settings, "mailing.consent_text") ?? "Agreed to receive email updates.";
      const { error } = await publicClient()
        .from("mailing_list")
        .insert({ email: d.email.toLowerCase(), consent: true, consent_text: consentText, source: "website" });
      if (error?.code === "23505") return {}; // already subscribed: treat as success, reveal nothing
      return { error: error?.message };
    },
  });
}

export async function contactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return run({
    formData,
    bucket: "contact",
    schema: contactSchema,
    success: "Thank you — your message has been sent. We'll reply by email.",
    store: async (d) => {
      const { error } = await publicClient()
        .from("inquiries")
        .insert({ kind: "contact", name: d.name, email: d.email, phone: d.phone ?? null, message: d.message, details: {} });
      return { error: error?.message };
    },
  });
}

export async function performInquiryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return run({
    formData,
    bucket: "perform",
    schema: performSchema,
    success: "Thank you — your performance request has been received. We'll be in touch by email.",
    store: async (d) => {
      const { error } = await publicClient()
        .from("inquiries")
        .insert({
          kind: "perform",
          name: d.name,
          organization: d.organization,
          email: d.email,
          phone: d.phone ?? null,
          message: d.message,
          details: {
            venue_type: d.venue_type,
            venue_address: d.venue_address ?? null,
            preferred_dates: d.preferred_dates ?? null,
            audience_size: d.audience_size ?? null,
          },
        });
      return { error: error?.message };
    },
  });
}

export async function alumniSubmitAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return run({
    formData,
    bucket: "alumni",
    schema: alumniSchema,
    success: "Thank you! Your profile has been submitted for review. It will not appear publicly until an NWCC administrator approves it.",
    store: async (d) => {
      const uni = lookupUniversity(d.university);
      const { error } = await publicClient()
        .from("alumni_profiles")
        .insert({
          display_name: d.display_name,
          university: d.university,
          university_lat: uni?.lat ?? null,
          university_lng: uni?.lng ?? null,
          graduation_year: d.graduation_year ?? null,
          major: d.major ?? null,
          career_field: d.career_field ?? null,
          metro_area: d.metro_area ?? null,
          nwcc_participation: d.nwcc_participation ?? null,
          reflection: d.reflection ?? null,
          contact_email: d.contact_email,
          consent_public: true,
          adult_confirmed: true,
          consent_text: ALUMNI_CONSENT_TEXT,
          status: "pending",
        });
      return { error: error?.message };
    },
  });
}

export async function alumniChangeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return run({
    formData,
    bucket: "alumni-change",
    schema: alumniChangeSchema,
    success: "Thank you — we've received your request and will update or remove your profile promptly.",
    store: async (d) => {
      const { error } = await publicClient()
        .from("inquiries")
        .insert({
          kind: "alumni_change",
          name: d.name,
          email: d.email,
          message: d.message,
          details: { request: d.request },
        });
      return { error: error?.message };
    },
  });
}
