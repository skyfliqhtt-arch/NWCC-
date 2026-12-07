import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { dateParts, eventWhen, TZ } from "@/lib/utils/dates";
import type { NwccEvent } from "@/types";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function DateBlock({ event, dark }: { event: NwccEvent; dark?: boolean }) {
  const { year, month, day } = dateParts(event.starts_at);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: TZ }).format(new Date(event.starts_at));
  if (event.date_approximate && event.date_label && !/\d{1,2},? \d{4}$/.test(event.date_label)) {
    // Season/range-only labels: show the label, not an invented day number.
    return (
      <div className={cn("w-24 shrink-0 border-t-2 pt-3", dark ? "border-gold-soft" : "border-gold")} aria-hidden="true">
        <p className={cn("font-display text-2xl font-semibold leading-tight", dark ? "text-white" : "text-navy")}>{event.date_label}</p>
      </div>
    );
  }
  return (
    <div className={cn("w-24 shrink-0 border-t-2 pt-3", dark ? "border-gold-soft" : "border-gold")} aria-hidden="true">
      <p className={cn("text-xs font-semibold tracking-[0.2em]", dark ? "text-gold-soft" : "text-gold-ink")}>
        {MONTHS[month - 1]} · {year}
      </p>
      <p className={cn("font-display text-6xl font-medium leading-none", dark ? "text-white" : "text-navy")}>{day}</p>
      <p className={cn("mt-1 text-xs font-semibold uppercase tracking-widest", dark ? "text-periwinkle-soft" : "text-ink-soft")}>{weekday}</p>
    </div>
  );
}

export function EventCard({ event, headingLevel = "h3", dark }: { event: NwccEvent; headingLevel?: "h2" | "h3" | "h4"; dark?: boolean }) {
  const Heading = headingLevel;
  const when = eventWhen(event);
  const href = `/performances/${event.slug}`;
  return (
    <article className={cn("group relative grid gap-5 border-t py-7 sm:grid-cols-[6rem_1fr_auto] sm:gap-8", dark ? "border-white/15" : "border-ivory-edge")}>
      <DateBlock event={event} dark={dark} />
      <div>
        <p className={cn("eyebrow mb-2", dark && "!text-gold-soft")}>
          {event.event_type === "concert" ? "Concert" : event.event_type[0].toUpperCase() + event.event_type.slice(1)} · {event.ensemble}
        </p>
        <Heading className={cn("display display-sm", dark ? "text-white" : "text-navy")}>
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-none">
            {event.title}
          </Link>
        </Heading>
        <ul className={cn("mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[0.95rem]", dark ? "text-periwinkle-soft" : "text-ink-soft")}>
          <li className="flex items-center gap-2">
            <Icon name="calendar" size={16} />
            <span className="sr-only">Date: </span>
            {when.date}
          </li>
          {when.time && (
            <li className="flex items-center gap-2">
              <Icon name="clock" size={16} />
              <span className="sr-only">Time: </span>
              {when.time}
            </li>
          )}
          {event.venue_name && (
            <li className="flex items-center gap-2">
              <Icon name="pin" size={16} />
              <span className="sr-only">Venue: </span>
              {event.venue_name}
            </li>
          )}
        </ul>
        {event.summary && <p className={cn("mt-3 max-w-xl", dark ? "text-white/80" : "text-ink-soft")}>{event.summary}</p>}
      </div>
      <div className="self-center">
        <span
          className={cn(
            "inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] transition-colors",
            dark ? "text-gold-soft" : "text-navy",
          )}
        >
          Learn more <span className="sr-only">about {event.title}</span>
          <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
