export type FormState = {
  /** idle: not submitted · success: stored · preview: valid but NOT stored (no database) · error: see message / fields */
  status: "idle" | "success" | "preview" | "error";
  message: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values, echoed back after a validation error so nothing the visitor typed is lost. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle", message: "" };
