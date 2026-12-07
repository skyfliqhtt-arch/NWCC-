"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/components/forms/FormUI";
import { Icon } from "@/components/ui/Icon";
import { initialFormState, type FormState } from "@/lib/actions/types";
import type { SettingDef } from "@/lib/settings/defs";

type Item = { def: SettingDef; value: string | boolean | string[] | number | null; needsReview: boolean };
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-disabled={pending}>
      {pending ? "Saving…" : "Save settings"}
    </button>
  );
}

function SettingField({ item, error, baseId }: { item: Item; error?: string; baseId: string }) {
  const { def, value, needsReview } = item;
  const id = `${baseId}-${def.key.replace(/\W/g, "-")}`;
  const describedBy = [def.help ? `${id}-help` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const common = { id, name: def.key, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy } as const;
  const text = Array.isArray(value) ? value.join("\n") : value === null || typeof value === "boolean" ? "" : String(value);

  let control: React.ReactNode;
  if (def.type === "boolean") {
    control = <input {...common} type="checkbox" defaultChecked={value === true} className="h-5 w-5 accent-gold" />;
  } else if (def.type === "textarea" || def.type === "lines") {
    control = <textarea {...common} rows={def.type === "lines" ? 4 : 3} defaultValue={text} className="input" />;
  } else if (def.type === "select") {
    control = (
      <select {...common} defaultValue={text} className="input">
        {def.options?.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = <input {...common} type={def.type === "email" ? "email" : def.type === "url" ? "url" : "text"} defaultValue={text} className="input" />;
  }

  return (
    <div id={def.key} className="scroll-mt-28 border-t border-ivory-edge py-5">
      <label htmlFor={id} className="field-label">
        {def.label}
        {def.public === false && <span className="ml-2 text-xs font-normal text-ink-soft">(staff only)</span>}
      </label>
      <div className={def.type === "boolean" ? "mt-1" : ""}>{control}</div>
      {def.help && (
        <p id={`${id}-help`} className="field-hint">
          {def.help}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
      {def.review && (
        <div className="mt-3 flex items-start gap-3 border-l-4 border-burgundy bg-paper p-4 text-sm">
          <Icon name="warning" size={18} className="mt-0.5 shrink-0 text-burgundy" />
          <div>
            <p className="font-semibold text-burgundy">{needsReview ? "Needs confirmation" : "Confirmed"}</p>
            {def.reviewNote && <p className="mt-1 text-ink-soft">{def.reviewNote}</p>}
            <label className="mt-2 flex items-center gap-2 font-semibold text-navy">
              <input type="checkbox" name={`confirm__${def.key}`} defaultChecked={!needsReview} className="h-4 w-4 accent-gold" />I have confirmed this value
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

export function SettingsForm({ groups, action }: { groups: { name: string; items: Item[] }[]; action: Action }) {
  const [state, formAction] = useActionState(action, initialFormState);
  const baseId = useId();
  return (
    <form action={formAction} className="space-y-12" noValidate>
      <FormMessage state={state} />
      {groups.map((g) => (
        <fieldset key={g.name}>
          <legend className="display display-md text-navy">{g.name}</legend>
          <div className="mt-2">
            {g.items.map((item) => (
              <SettingField key={item.def.key} item={item} error={state.fieldErrors?.[item.def.key]} baseId={baseId} />
            ))}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-0 -mx-4 border-t border-ivory-edge bg-ivory/95 px-4 py-4 backdrop-blur">
        <Save />
      </div>
    </form>
  );
}
