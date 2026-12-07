import { z } from "zod";

// Server-side validation for every public form. The same messages are shown inline next to each field.

const text = (label: string, max = 200) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `${label[0].toUpperCase()}${label.slice(1)} is too long (max ${max} characters).`);

const optionalText = (max = 200) =>
  z
    .string()
    .trim()
    .max(max, `Too long (max ${max} characters).`)
    .optional()
    .transform((v) => (v ? v : undefined));

const email = z.string().trim().min(1, "Enter your email address.").max(200).email("Enter a valid email address, like name@example.com.");

const checked = (message: string) =>
  z
    .union([z.literal("on"), z.literal("true"), z.literal("yes")], { error: message })
    .transform(() => true as const);

export const ALUMNI_CONSENT_TEXT =
  "I want my profile to appear on the public NWCC Alumni Network. I understand it will show my name, university and any other details I chose to share — never my email address — and that NWCC will review it before it is published. I can ask NWCC to edit or remove it at any time.";

export const ALUMNI_ADULT_TEXT = "I am 18 or older and no longer a current NWCC student.";

export const mailingListSchema = z.object({
  email,
  consent: checked("Please tick the box to agree to receive email updates."),
});

export const contactSchema = z.object({
  name: text("your name", 120),
  email,
  phone: optionalText(40),
  message: text("a message", 3000),
});

export const performSchema = z.object({
  name: text("your name", 120),
  organization: text("your organization's name", 160),
  email,
  phone: optionalText(40),
  venue_type: z.enum(["senior-living", "nonprofit", "church", "school", "community-center", "other"], {
    error: "Choose the type of venue.",
  }),
  venue_address: optionalText(240),
  preferred_dates: optionalText(240),
  audience_size: optionalText(40),
  message: text("a few details about the event", 3000),
});

const thisYear = new Date().getFullYear();

export const alumniSchema = z.object({
  display_name: text("the name you'd like shown", 80),
  contact_email: email,
  university: text("your university or college", 160),
  graduation_year: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || (Number.isInteger(v) && v >= 1990 && v <= thisYear + 6), {
      message: `Enter a year between 1990 and ${thisYear + 6}.`,
    }),
  major: optionalText(120),
  career_field: optionalText(120),
  metro_area: optionalText(120),
  nwcc_participation: optionalText(300),
  reflection: optionalText(900),
  adult_confirmed: checked("Please confirm you are 18 or older and no longer a current NWCC student."),
  consent_public: checked("Please give your consent to publish your profile."),
});

export const alumniChangeSchema = z.object({
  name: text("your name", 120),
  email,
  request: z.enum(["edit", "remove"], { error: "Choose edit or remove." }),
  message: text("the details", 2000),
});

export type FieldErrors = Record<string, string>;

/** Flatten zod issues into { field: message } (first message per field). */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
