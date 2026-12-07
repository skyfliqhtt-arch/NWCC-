"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/components/forms/FormUI";
import { signInAction } from "@/lib/admin/actions";
import { initialFormState } from "@/lib/actions/types";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary w-full justify-center" disabled={pending} aria-disabled={pending}>
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(signInAction, initialFormState);
  const id = useId();
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <div>
        <label htmlFor={`${id}-email`} className="field-label">
          Email
        </label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="username" required defaultValue={state.values?.email ?? ""} className="input" />
      </div>
      <div>
        <label htmlFor={`${id}-pw`} className="field-label">
          Password
        </label>
        <input id={`${id}-pw`} name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <Submit />
    </form>
  );
}
