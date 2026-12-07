import Link from "next/link";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

/** Builds `/path?a=1&b=2`, dropping empty values. */
export function buildHref(path: string, params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v) !== "") sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Server-rendered pagination: plain links, so it works without JavaScript. */
export function Pagination({
  path,
  params,
  page,
  totalPages,
  label = "Pagination",
}: {
  path: string;
  params: Record<string, string | number | undefined | null>;
  page: number;
  totalPages: number;
  label?: string;
}) {
  if (totalPages <= 1) return null;
  const href = (p: number) => buildHref(path, { ...params, page: p > 1 ? p : undefined });
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  return (
    <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ivory-edge pt-6">
      <p className="text-sm text-ink-soft" aria-live="polite">
        Page {page} of {totalPages}
      </p>
      <ul className="flex flex-wrap items-center gap-2">
        <li>
          {page > 1 ? (
            <Link href={href(page - 1)} rel="prev" className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold text-navy hover:underline">
              <Icon name="chevronLeft" size={16} /> Previous
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold text-ink-soft/60" aria-disabled="true">
              <Icon name="chevronLeft" size={16} /> Previous
            </span>
          )}
        </li>
        {pages.map((p, i) => (
          <li key={p} className="flex items-center gap-2">
            {i > 0 && pages[i - 1] !== p - 1 && <span aria-hidden="true">…</span>}
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center border px-3 text-sm font-semibold",
                p === page ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy",
              )}
            >
              {p}
            </Link>
          </li>
        ))}
        <li>
          {page < totalPages ? (
            <Link href={href(page + 1)} rel="next" className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold text-navy hover:underline">
              Next <Icon name="chevronRight" size={16} />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold text-ink-soft/60" aria-disabled="true">
              Next <Icon name="chevronRight" size={16} />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
