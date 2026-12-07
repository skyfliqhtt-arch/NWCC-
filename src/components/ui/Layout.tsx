import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Decorative five-line music staff, used as a quiet background motif. */
export function Staff({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 h-[3.5rem] opacity-60", className)}
      style={{
        backgroundImage: "repeating-linear-gradient(to bottom, color-mix(in srgb, var(--color-gold) 55%, transparent) 0 1px, transparent 1px 0.875rem)",
        maskImage: "linear-gradient(to right, transparent, #000 25%, #000 75%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, #000 25%, #000 75%, transparent)",
      }}
    />
  );
}

/** Heading block used at the top of home-page and inner-page sections. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  align = "left",
  as: Tag = "h2",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Tag id={id} className="display display-lg text-navy [.surface-dark_&]:text-white">
        {title}
      </Tag>
      {intro && <p className="mt-5 text-lg text-ink-soft [.surface-dark_&]:text-periwinkle-soft">{intro}</p>}
    </div>
  );
}

/** Inner-page header: eyebrow, large serif title, intro, and an optional side visual. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-ivory-edge bg-ivory">
      <Staff className="top-10 hidden md:block" />
      <div className={cn("container-x relative grid gap-10 pb-12 pt-14 md:pb-16 md:pt-20", aside ? "lg:grid-cols-[1.25fr_1fr] lg:items-center" : undefined)}>
        <div>
          {eyebrow && <p className="eyebrow rise mb-4">{eyebrow}</p>}
          <h1 className="display display-xl rise rise-2 text-navy">{title}</h1>
          {intro && <p className="rise rise-3 mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">{intro}</p>}
          {children && <div className="rise rise-4 mt-8">{children}</div>}
        </div>
        {aside && <div className="rise rise-3">{aside}</div>}
      </div>
    </header>
  );
}

/** Secondary navigation shared by About / Leadership / Volunteer recognition / Contact. */
const aboutLinks = [
  { href: "/about", label: "About NWCC" },
  { href: "/leadership", label: "Leadership" },
  { href: "/service", label: "Volunteer recognition" },
  { href: "/contact", label: "Contact" },
];

export function SubNav({ current }: { current: string }) {
  return (
    <nav aria-label="About NWCC sections" className="border-b border-ivory-edge bg-paper">
      <ul className="container-x flex gap-x-7 gap-y-1 overflow-x-auto py-3 text-sm font-semibold">
        {aboutLinks.map((l) => (
          <li key={l.href} className="shrink-0">
            <Link
              href={l.href}
              aria-current={current === l.href ? "page" : undefined}
              className={cn(
                "inline-block border-b-2 py-1 transition-colors",
                current === l.href ? "border-gold text-navy" : "border-transparent text-ink-soft hover:text-navy",
              )}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Section({
  children,
  tone = "ivory",
  className,
  labelledBy,
  id,
}: {
  children: ReactNode;
  tone?: "ivory" | "paper" | "deep" | "navy";
  className?: string;
  labelledBy?: string;
  id?: string;
}) {
  const tones = {
    ivory: "bg-ivory",
    paper: "bg-paper",
    deep: "bg-ivory-deep",
    navy: "surface-dark bg-navy-deep text-white",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 md:py-24", tones[tone], className)}>
      {children}
    </section>
  );
}

/** A notice box (info / caution). Never relies on color alone: it has an icon and a visible label. */
export function Notice({ children, title, tone = "info" }: { children: ReactNode; title?: string; tone?: "info" | "caution" }) {
  return (
    <div
      role="note"
      className={cn(
        "border-l-4 bg-paper p-5 text-[0.97rem] leading-relaxed",
        tone === "info" ? "border-navy" : "border-burgundy",
      )}
    >
      {title && <p className="mb-1 font-semibold text-navy">{title}</p>}
      <div className="text-ink-soft">{children}</div>
    </div>
  );
}
