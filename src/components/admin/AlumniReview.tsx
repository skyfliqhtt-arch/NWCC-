"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/components/forms/FormUI";
import { initialFormState, type FormState } from "@/lib/actions/types";
import type { AlumniSubmission } from "@/types";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary btn-sm" disabled={pending} aria-disabled={pending}>
      {pending ? "Saving…" : "Save decision"}
    </button>
  );
}

export function AlumniReview({ alumnus, action, suggested }: { alumnus: AlumniSubmission; action: Action; suggested: { lat: number; lng: number } | null }) {
  const [state, formAction] = useActionState(action, initialFormState);
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  return (
    <form action={formAction} className="mt-5 space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={f("name")} className="field-label">
            Display name
          </label>
          <input id={f("name")} name="display_name" defaultValue={alumnus.display_name} className="input" />
        </div>
        <div>
          <label htmlFor={f("uni")} className="field-label">
            University
          </label>
          <input id={f("uni")} name="university" defaultValue={alumnus.university} className="input" />
        </div>
        <div>
          <label htmlFor={f("lat")} className="field-label">
            Latitude (campus)
          </label>
          <input id={f("lat")} name="university_lat" inputMode="decimal" defaultValue={alumnus.university_lat ?? suggested?.lat ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={f("lng")} className="field-label">
            Longitude (campus)
          </label>
          <input id={f("lng")} name="university_lng" inputMode="decimal" defaultValue={alumnus.university_lng ?? suggested?.lng ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={f("year")} className="field-label">
            Graduation year
          </label>
          <input id={f("year")} name="graduation_year" inputMode="numeric" defaultValue={alumnus.graduation_year ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={f("major")} className="field-label">
            Major
          </label>
          <input id={f("major")} name="major" defaultValue={alumnus.major ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={f("career")} className="field-label">
            Career field
          </label>
          <input id={f("career")} name="career_field" defaultValue={alumnus.career_field ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={f("metro")} className="field-label">
            Metropolitan area
          </label>
          <input id={f("metro")} name="metro_area" defaultValue={alumnus.metro_area ?? ""} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor={f("part")} className="field-label">
          NWCC participation
        </label>
        <input id={f("part")} name="nwcc_participation" defaultValue={alumnus.nwcc_participation ?? ""} className="input" />
      </div>
      <div>
        <label htmlFor={f("refl")} className="field-label">
          Reflection (public)
        </label>
        <textarea id={f("refl")} name="reflection" rows={3} defaultValue={alumnus.reflection ?? ""} className="input" />
      </div>
      <div>
        <label htmlFor={f("notes")} className="field-label">
          Private notes (never public)
        </label>
        <textarea id={f("notes")} name="admin_notes" rows={2} defaultValue={alumnus.admin_notes ?? ""} className="input" />
      </div>
      <label className="flex items-center gap-3 text-sm font-semibold text-navy">
        <input type="checkbox" name="removal_requested" defaultChecked={alumnus.removal_requested} className="h-4 w-4 accent-gold" />
        Removal requested by this person
      </label>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor={f("status")} className="field-label">
            Decision
          </label>
          <select id={f("status")} name="status" defaultValue={alumnus.status} className="input !w-52">
            <option value="pending">Pending review</option>
            <option value="approved">Approve (publish)</option>
            <option value="rejected">Reject</option>
            <option value="removed">Remove from site</option>
          </select>
        </div>
        <Save />
      </div>
    </form>
  );
}
