import { isoToPacificLocal } from "@/lib/utils/dates";
import type { Resource } from "./resources";

export type FormValue = string | boolean;

/** Database row → the strings and booleans an HTML form needs. */
export function toFormValues(resource: Resource, row: Record<string, unknown> | null): Record<string, FormValue> {
  const out: Record<string, FormValue> = {};
  for (const f of resource.fields) {
    const v = row?.[f.name];
    switch (f.type) {
      case "boolean":
        out[f.name] = row ? v === true : f.name === "published";
        break;
      case "lines":
        out[f.name] = Array.isArray(v) ? v.join("\n") : "";
        break;
      case "links":
        out[f.name] = Array.isArray(v) ? (v as { label: string; url: string }[]).map((l) => `${l.label} | ${l.url}`).join("\n") : "";
        break;
      case "datetime":
        out[f.name] = typeof v === "string" && v ? isoToPacificLocal(v) : "";
        break;
      case "number":
        out[f.name] = v === null || v === undefined ? (f.name === "sort_order" ? "100" : "") : String(v);
        break;
      default:
        out[f.name] = v === null || v === undefined ? "" : String(v);
    }
  }
  return out;
}
