/* eslint-disable @next/next/no-img-element */
"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/actions/types";
import { initialFormState } from "@/lib/actions/types";
import type { Field } from "@/lib/admin/resources";
import { FormMessage } from "@/components/forms/FormUI";
import { cn } from "@/lib/utils";

type Values = Record<string, string | boolean>;
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

function FieldInput({ field, value, error, baseId }: { field: Field; value: string | boolean; error?: string; baseId: string }) {
  const id = `${baseId}-${field.name}`;
  const describedBy = [field.help ? `${id}-help` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const common = { id, name: field.name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy } as const;
  const label = (
    <label htmlFor={id} className="field-label">
      {field.label}
      {field.required && (
        <span className="text-burgundy">
          {" "}
          *<span className="sr-only"> required</span>
        </span>
      )}
    </label>
  );
  const notes = (
    <>
      {field.help && (
        <p id={`${id}-help`} className="field-hint">
          {field.help}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </>
  );

  if (field.type === "boolean") {
    return (
      <div className="flex items-start gap-3 sm:col-span-2">
        <input {...common} type="checkbox" defaultChecked={value === true} className="mt-1 h-5 w-5 accent-gold" />
        <div>
          <label htmlFor={id} className="font-semibold text-navy">
            {field.label}
          </label>
          {notes}
        </div>
      </div>
    );
  }

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
    case "lines":
    case "links":
      control = <textarea {...common} rows={field.type === "textarea" ? 4 : 5} defaultValue={String(value)} className="input font-mono text-[0.92rem]" spellCheck={field.type === "textarea"} />;
      break;
    case "markdown":
      control = <textarea {...common} rows={16} defaultValue={String(value)} className="input font-mono text-[0.92rem]" />;
      break;
    case "select":
      control = (
        <select {...common} defaultValue={String(value)} className="input">
          {!field.required && <option value="">— none —</option>}
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "image":
      control = (
        <div className="space-y-3">
          {typeof value === "string" && value && <img src={value} alt="Current photo" className="h-28 w-auto border border-ivory-edge object-cover" />}
          <input {...common} type="text" defaultValue={String(value)} placeholder="https://…" className="input" />
          <div>
            <label htmlFor={`${id}-file`} className="field-hint !mt-0">
              Or upload a new photo (JPEG, PNG, WebP or AVIF, up to 5 MB):
            </label>
            <input id={`${id}-file`} name={`file__${field.name}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="mt-1 block w-full text-sm" />
          </div>
        </div>
      );
      break;
    default: {
      const type = field.type === "date" ? "date" : field.type === "datetime" ? "datetime-local" : field.type === "number" ? "number" : field.type === "email" ? "email" : field.type === "url" || field.type === "imslp" ? "url" : "text";
      control = <input {...common} type={type} defaultValue={String(value)} step={field.type === "number" ? "any" : undefined} className="input" />;
    }
  }

  return (
    <div className={cn(field.wide || field.type === "markdown" || field.type === "image" ? "sm:col-span-2" : "")}>
      {label}
      {control}
      {notes}
    </div>
  );
}

/** Generic edit form generated from a resource's field list. */
export function RecordForm({ fields, values, action, submitLabel = "Save changes", initialMessage }: { fields: Field[]; values: Values; action: Action; submitLabel?: string; initialMessage?: string }) {
  const start: FormState = initialMessage ? { status: "success", message: initialMessage } : initialFormState;
  const [state, formAction] = useActionState(action, start);
  const baseId = useId();
  return (
    <form action={formAction} className="space-y-6" encType="multipart/form-data" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-6 sm:grid-cols-2">
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name] ?? ""} error={state.fieldErrors?.[f.name]} baseId={baseId} />
        ))}
      </div>
      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-ivory-edge bg-ivory/95 px-4 py-4 backdrop-blur">
        <Save label={submitLabel} />
      </div>
    </form>
  );
}
