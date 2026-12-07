"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/actions/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

/** Honeypot + render-time stamp used by server-side spam checks. Invisible to people and assistive tech. */
export function SpamFields() {
  const [t, setT] = useState("");
  useEffect(() => setT(String(Date.now())), []);
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" name="_hp" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
      <input type="hidden" name="_t" value={t} readOnly />
    </div>
  );
}

export function SubmitButton({ children, pendingLabel = "Sending…", className }: { children: ReactNode; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={cn("btn btn-primary", className)} disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Announces the outcome to screen readers and shows it visibly. Takes focus when an error needs attention. */
export function FormMessage({ state }: { state: FormState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") ref.current?.focus();
  }, [state]);

  if (state.status === "idle") return <div aria-live="polite" role="status" className="sr-only" />;

  const tone =
    state.status === "success"
      ? "border-forest bg-forest/10 text-forest"
      : state.status === "preview"
        ? "border-gold-ink bg-gold-soft/40 text-ink"
        : "border-[#9b1c1c] bg-[#9b1c1c]/10 text-[#7f1717]";
  const icon = state.status === "success" ? "check" : state.status === "preview" ? "info" : "warning";
  const errors = state.fieldErrors ? Object.values(state.fieldErrors) : [];

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={state.status === "error" ? "alert" : "status"}
      className={cn("mb-5 flex gap-3 border-l-4 p-4 text-[0.97rem] font-medium", tone)}
    >
      <Icon name={icon} size={22} className="mt-0.5 shrink-0" />
      <div>
        <p>{state.message}</p>
        {errors.length > 1 && (
          <ul className="mt-2 list-disc pl-5 font-normal">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

type Common = {
  name: string;
  label: string;
  state: FormState;
  required?: boolean;
  hint?: string;
  className?: string;
};

function describe(id: string, hint?: string, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
}

export function TextField({
  name,
  label,
  state,
  required,
  hint,
  className,
  type = "text",
  autoComplete,
  list,
  inputMode,
  maxLength,
}: Common & { type?: string; autoComplete?: string; list?: string; inputMode?: "text" | "numeric" | "email" | "tel"; maxLength?: number }) {
  const id = useId();
  const error = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-burgundy"> *<span className="sr-only"> required</span></span> : <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        list={list}
        inputMode={inputMode}
        maxLength={maxLength}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, hint, error)}
        className="input"
      />
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextArea({ name, label, state, required, hint, className, rows = 5, maxLength }: Common & { rows?: number; maxLength?: number }) {
  const id = useId();
  const error = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-burgundy"> *<span className="sr-only"> required</span></span> : <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        maxLength={maxLength}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, hint, error)}
        className="input"
      />
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  name,
  label,
  state,
  required,
  hint,
  className,
  options,
  placeholder = "Choose one…",
}: Common & { options: { value: string; label: string }[]; placeholder?: string }) {
  const id = useId();
  const error = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-burgundy"> *<span className="sr-only"> required</span></span> : <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      <select
        id={id}
        name={name}
        required={required}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, hint, error)}
        className="input"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckboxField({ name, state, children, className }: { name: string; state: FormState; children: ReactNode; className?: string }) {
  const id = useId();
  const error = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required
          defaultChecked={state.values?.[name] === "on"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-navy"
        />
        <label htmlFor={id} className="text-[0.97rem] leading-snug text-ink">
          {children}
        </label>
      </div>
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
