"use client";

import { useActionState, useId } from "react";
import {
  alumniChangeAction,
  alumniSubmitAction,
  contactAction,
  performInquiryAction,
  subscribeAction,
} from "@/lib/actions/public";
import { initialFormState } from "@/lib/actions/types";
import { ALUMNI_ADULT_TEXT, ALUMNI_CONSENT_TEXT } from "@/lib/validation/schemas";
import { UNIVERSITIES } from "@/lib/geo/universities";
import { cn } from "@/lib/utils";
import { CheckboxField, FormMessage, SelectField, SpamFields, SubmitButton, TextArea, TextField } from "./FormUI";

/* ── Mailing list (footer + contact page) ─────────────────────── */
export function MailingListForm({ consentText, dark }: { consentText: string; dark?: boolean }) {
  const [state, action] = useActionState(subscribeAction, initialFormState);
  const id = useId();
  const emailError = state.fieldErrors?.email;
  const consentError = state.fieldErrors?.consent;

  if (state.status === "success" || state.status === "preview") {
    return <FormMessage state={state} />;
  }

  return (
    <form action={action} className="relative space-y-3" noValidate>
      <SpamFields />
      <FormMessage state={state} />
      <div>
        <label htmlFor={`${id}-email`} className={cn("field-label", dark && "text-white")}>
          Email address
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email ?? ""}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? `${id}-email-err` : undefined}
            className="input"
          />
          <SubmitButton pendingLabel="Joining…" className={cn("shrink-0", dark ? "btn-gold" : "")}>
            Subscribe
          </SubmitButton>
        </div>
        {emailError && (
          <p id={`${id}-email-err`} className={cn("field-error", dark && "!text-[#ffb4b4]")}>
            {emailError}
          </p>
        )}
      </div>
      <div className="flex items-start gap-3">
        <input
          id={`${id}-consent`}
          name="consent"
          type="checkbox"
          required
          defaultChecked={state.values?.consent === "on"}
          aria-invalid={consentError ? true : undefined}
          aria-describedby={consentError ? `${id}-consent-err` : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-gold"
        />
        <label htmlFor={`${id}-consent`} className={cn("text-sm leading-snug", dark ? "text-periwinkle-soft" : "text-ink-soft")}>
          {consentText}
        </label>
      </div>
      {consentError && (
        <p id={`${id}-consent-err`} className={cn("field-error", dark && "!text-[#ffb4b4]")}>
          {consentError}
        </p>
      )}
    </form>
  );
}

/* ── Contact ──────────────────────────────────────────────────── */
export function ContactForm() {
  const [state, action] = useActionState(contactAction, initialFormState);
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <SpamFields />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Your name" state={state} required autoComplete="name" />
        <TextField name="email" label="Email" type="email" state={state} required autoComplete="email" />
      </div>
      <TextField name="phone" label="Phone" type="tel" state={state} autoComplete="tel" />
      <TextArea name="message" label="How can we help?" state={state} required rows={6} />
      <SubmitButton>Send message</SubmitButton>
    </form>
  );
}

/* ── Invite NWCC to perform ───────────────────────────────────── */
export function PerformForm() {
  const [state, action] = useActionState(performInquiryAction, initialFormState);
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <SpamFields />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Your name" state={state} required autoComplete="name" />
        <TextField name="organization" label="Organization" state={state} required autoComplete="organization" />
        <TextField name="email" label="Email" type="email" state={state} required autoComplete="email" />
        <TextField name="phone" label="Phone" type="tel" state={state} autoComplete="tel" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="venue_type"
          label="Type of venue"
          state={state}
          required
          options={[
            { value: "senior-living", label: "Senior living community" },
            { value: "nonprofit", label: "Nonprofit organization" },
            { value: "church", label: "Church or faith community" },
            { value: "school", label: "School" },
            { value: "community-center", label: "Community center" },
            { value: "other", label: "Something else" },
          ]}
        />
        <TextField name="audience_size" label="Expected audience size" state={state} inputMode="numeric" />
      </div>
      <TextField name="venue_address" label="Venue address" state={state} autoComplete="street-address" />
      <TextField
        name="preferred_dates"
        label="Preferred dates or times"
        state={state}
        hint="NWCC rehearses Saturday evenings, so weekend afternoons often work best."
      />
      <TextArea name="message" label="Tell us about the event" state={state} required rows={5} hint="Space available, piano or sound system, stage size, and anything else we should know." />
      <SubmitButton>Send request</SubmitButton>
    </form>
  );
}

/* ── Alumni profile submission ────────────────────────────────── */
export function AlumniSubmitForm() {
  const [state, action] = useActionState(alumniSubmitAction, initialFormState);
  const listId = useId();
  if (state.status === "success" || state.status === "preview") return <FormMessage state={state} />;
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <SpamFields />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="display_name" label="Name to show publicly" state={state} required autoComplete="name" hint="First name and last initial is fine." />
        <TextField name="contact_email" label="Email (private)" type="email" state={state} required autoComplete="email" hint="Only NWCC administrators see this. It is never published." />
      </div>
      <div>
        <TextField name="university" label="University or college" state={state} required list={listId} hint="Pick from the list or type your own. Only the campus location is shown on the map." />
        <datalist id={listId}>
          {UNIVERSITIES.map((u) => (
            <option key={u.name} value={u.name} />
          ))}
        </datalist>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="graduation_year" label="Graduation year" state={state} inputMode="numeric" maxLength={4} />
        <TextField name="major" label="Major or field of study" state={state} />
        <TextField name="career_field" label="Career field" state={state} />
        <TextField name="metro_area" label="Metropolitan area" state={state} hint="City or region only — never a street address." />
      </div>
      <TextField name="nwcc_participation" label="How you took part in NWCC" state={state} hint="For example: Chamber orchestra, Choir, teaching, student leadership." />
      <TextArea name="reflection" label="A short reflection (optional)" state={state} rows={4} maxLength={900} hint="What did NWCC mean to you? Up to about 150 words." />

      <fieldset className="space-y-4 border border-ivory-edge bg-paper p-5">
        <legend className="px-2 text-sm font-semibold text-navy">Consent</legend>
        <CheckboxField name="adult_confirmed" state={state}>
          {ALUMNI_ADULT_TEXT}
        </CheckboxField>
        <CheckboxField name="consent_public" state={state}>
          {ALUMNI_CONSENT_TEXT}
        </CheckboxField>
      </fieldset>
      <SubmitButton pendingLabel="Submitting…">Submit for review</SubmitButton>
    </form>
  );
}

/* ── Alumni edit / removal request ────────────────────────────── */
export function AlumniChangeForm() {
  const [state, action] = useActionState(alumniChangeAction, initialFormState);
  if (state.status === "success" || state.status === "preview") return <FormMessage state={state} />;
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <SpamFields />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Name on your profile" state={state} required autoComplete="name" />
        <TextField name="email" label="Email" type="email" state={state} required autoComplete="email" />
      </div>
      <SelectField
        name="request"
        label="What would you like?"
        state={state}
        required
        options={[
          { value: "edit", label: "Edit my profile" },
          { value: "remove", label: "Remove my profile" },
        ]}
      />
      <TextArea name="message" label="Details" state={state} required rows={4} hint="Tell us what to change, or confirm you'd like it removed." />
      <SubmitButton>Send request</SubmitButton>
    </form>
  );
}
