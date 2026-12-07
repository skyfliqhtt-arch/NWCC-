import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Typographic lockup echoing the NWCC mark (a heavy serif "NW" over "Collaborative Center").
 * The original logo is only available as a small raster file; supply a vector/high-res copy to swap it in here.
 */
export function Logo({ dark, className }: { dark?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Northwest Collaborative Center — home"
      className={cn("group inline-flex items-center gap-3 no-underline", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "font-display text-[2.45rem] font-bold leading-[0.8] tracking-[-0.04em] transition-colors",
          dark ? "text-white" : "text-navy-deep",
        )}
      >
        NW
      </span>
      <span aria-hidden="true" className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.25rem] font-semibold tracking-wide", dark ? "text-white" : "text-navy-deep")}>Northwest</span>
        <span className={cn("mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.26em]", dark ? "text-gold-soft" : "text-navy-mid")}>
          Collaborative Center
        </span>
      </span>
    </Link>
  );
}
