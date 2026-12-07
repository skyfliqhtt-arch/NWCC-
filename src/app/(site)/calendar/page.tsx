import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section } from "@/components/ui/Layout";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { getEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { dateParts, eventWhen, formatTime, isMonthKey, isUpcoming, monthKey, monthLabel, shiftMonth } from "@/lib/utils/dates";
import type { EventType, NwccEvent } from "@/types";

export const metadata = pageMetadata({
  title: "Calendar of Events",
  description: "Upcoming concerts, rehearsals and meetings from Northwest Collaborative Center — with month, list and past-event views and calendar export.",
  path: "/calendar",
});

const TYPE_LABELS: Record<EventType, string> = { concert: "Concerts", rehearsal: "Rehearsals", meeting: "Meetings", class: "Classes", other: "Other" };
const WEEKDAYS = [
  ["Sunday", "Sun"],
  ["Monday", "Mon"],
  ["Tuesday", "Tue"],
  ["Wednesday", "Wed"],
  ["Thursday", "Thu"],
  ["Friday", "Fri"],
  ["Saturday", "Sat"],
] as const;
const PAGE_SIZE = 10;

type View = "month" | "list" | "past";
type SP = Promise<{ view?: string; month?: string; type?: string; ensemble?: string; page?: string }>;

export default async function CalendarPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const view: View = sp.view === "list" || sp.view === "past" ? sp.view : "month";
  const now = new Date();
  const todayKey = monthKey(now.toISOString());
  const month = isMonthKey(sp.month) ? sp.month : todayKey;

  const everything = await getEvents();
  const ensembles = [...new Set(everything.map((e) => e.ensemble))].sort();
  const type = (Object.keys(TYPE_LABELS) as EventType[]).includes(sp.type as EventType) ? (sp.type as EventType) : "";
  const ensemble = ensembles.includes(sp.ensemble ?? "") ? (sp.ensemble as string) : "";
  const filtered = everything.filter((e) => (!type || e.event_type === type) && (!ensemble || e.ensemble === ensemble));
  const filterParams = { type, ensemble };
  const filtersActive = Boolean(type || ensemble);

  const upcoming = filtered.filter((e) => isUpcoming(e, now));
  const past = filtered.filter((e) => !isUpcoming(e, now) && e.status !== "cancelled").sort((a, b) => b.starts_at.localeCompare(a.starts_at));

  const views: { key: View; label: string; icon: "calendar" | "list" | "clock" }[] = [
    { key: "month", label: "Month", icon: "calendar" },
    { key: "list", label: "Upcoming list", icon: "list" },
    { key: "past", label: "Past events", icon: "clock" },
  ];

  return (
    <>
      <PageHero
        eyebrow="What's on"
        title="Calendar of events"
        intro="Concerts, rehearsals and meetings. Times are Pacific. Where a date is still being confirmed, the calendar says so instead of guessing."
      >
        <ButtonLink href="/calendar.ics" variant="secondary" small>
          <Icon name="download" size={16} /> Download upcoming events (.ics)
        </ButtonLink>
      </PageHero>

      <Section tone="paper" className="!py-10 md:!py-14">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ivory-edge pb-6">
            <nav aria-label="Calendar views">
              <ul className="flex flex-wrap gap-6 text-sm font-semibold">
                {views.map((v) => (
                  <li key={v.key}>
                    <Link
                      href={buildHref("/calendar", { view: v.key === "month" ? undefined : v.key, month: v.key === "month" && month !== todayKey ? month : undefined, ...filterParams })}
                      aria-current={view === v.key ? "page" : undefined}
                      className={cn("inline-flex items-center gap-2 border-b-2 pb-1", view === v.key ? "border-gold text-navy" : "border-transparent text-ink-soft hover:text-navy")}
                    >
                      <Icon name={v.icon} size={16} /> {v.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <form method="get" action="/calendar" aria-label="Filter events" className="flex flex-wrap items-end gap-3">
              {view !== "month" && <input type="hidden" name="view" value={view} />}
              {view === "month" && month !== todayKey && <input type="hidden" name="month" value={month} />}
              <div>
                <label htmlFor="cal-type" className="field-label">
                  Event type
                </label>
                <select id="cal-type" name="type" defaultValue={type} className="input !w-44">
                  <option value="">All types</option>
                  {(Object.keys(TYPE_LABELS) as EventType[]).map((t) => (
                    <option key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cal-ens" className="field-label">
                  Ensemble
                </label>
                <select id="cal-ens" name="ensemble" defaultValue={ensemble} className="input !w-48">
                  <option value="">All ensembles</option>
                  {ensembles.map((en) => (
                    <option key={en} value={en}>
                      {en}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Apply
              </button>
              {filtersActive && (
                <Link href={buildHref("/calendar", { view: view === "month" ? undefined : view })} className="link pb-2 text-sm">
                  Clear filters
                </Link>
              )}
            </form>
          </div>

          {view === "month" && <MonthView month={month} todayKey={todayKey} events={filtered} filterParams={filterParams} />}
          {view === "list" && <ListView events={upcoming} filtersActive={filtersActive} />}
          {view === "past" && <PastView events={past} page={parseInt(sp.page ?? "1", 10) || 1} filterParams={filterParams} />}
        </div>
      </Section>
    </>
  );
}

/* ── Month ─────────────────────────────────────────────────────── */
function MonthView({ month, todayKey, events, filterParams }: { month: string; todayKey: string; events: NwccEvent[]; filterParams: Record<string, string> }) {
  const [y, m] = month.split("-").map(Number);
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const today = dateParts(new Date().toISOString());
  const todayDay = monthKey(new Date().toISOString()) === month ? today.day : -1;

  const inMonth = events.filter((e) => monthKey(e.starts_at) === month);
  const dated = inMonth.filter((e) => !e.date_approximate);
  const undated = inMonth.filter((e) => e.date_approximate);
  const byDay = new Map<number, NwccEvent[]>();
  for (const e of dated) {
    const d = dateParts(e.starts_at).day;
    byDay.set(d, [...(byDay.get(d) ?? []), e]);
  }

  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const link = (mk: string) => buildHref("/calendar", { month: mk === todayKey ? undefined : mk, ...filterParams });

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="display display-md text-navy" id="month-heading" aria-live="polite">
          {monthLabel(month)}
        </h2>
        <div className="flex items-center gap-2">
          <Link href={link(prev)} className="btn btn-secondary btn-sm" aria-label={`Previous month, ${monthLabel(prev)}`}>
            <Icon name="chevronLeft" size={16} /> {monthLabel(prev).split(" ")[0]}
          </Link>
          {month !== todayKey && (
            <Link href={link(todayKey)} className="btn btn-secondary btn-sm">
              Today
            </Link>
          )}
          <Link href={link(next)} className="btn btn-secondary btn-sm" aria-label={`Next month, ${monthLabel(next)}`}>
            {monthLabel(next).split(" ")[0]} <Icon name="chevronRight" size={16} />
          </Link>
        </div>
      </div>

      {/* Desktop: grid */}
      <div className="mt-6 hidden overflow-x-auto md:block">
        <table className="w-full table-fixed border-collapse border border-ivory-edge" aria-labelledby="month-heading">
          <thead>
            <tr>
              {WEEKDAYS.map(([full, short]) => (
                <th key={full} scope="col" className="border border-ivory-edge bg-ivory px-2 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  <abbr title={full} className="no-underline">
                    {short}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((day, di) => {
                  const dayEvents = day ? (byDay.get(day) ?? []) : [];
                  return (
                    <td key={di} className={cn("h-28 border border-ivory-edge p-1.5 align-top", day ? "bg-paper" : "bg-ivory/60", day === todayDay && "outline outline-2 -outline-offset-2 outline-gold")}>
                      {day && (
                        <>
                          <p className={cn("mb-1 text-sm font-semibold", day === todayDay ? "text-gold-ink" : "text-ink-soft")}>
                            {day}
                            {day === todayDay && <span className="sr-only"> (today)</span>}
                          </p>
                          <ul className="space-y-1">
                            {dayEvents.map((e) => (
                              <li key={e.id}>
                                <Link
                                  href={`/performances/${e.slug}`}
                                  className={cn(
                                    "block border-l-2 bg-ivory px-1.5 py-1 text-xs leading-snug text-navy hover:bg-ivory-deep",
                                    e.status === "cancelled" ? "border-burgundy line-through" : "border-gold",
                                  )}
                                >
                                  <span className="block font-semibold">{formatTime(e.starts_at).replace(/ P[SD]T$/, "")}</span>
                                  {e.title}
                                  {e.status === "cancelled" && <span className="sr-only"> (cancelled)</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: agenda */}
      <div className="mt-6 md:hidden">
        {dated.length === 0 ? (
          <p className="border border-dashed border-ivory-edge p-6 text-center text-ink-soft">No scheduled events in {monthLabel(month)}.</p>
        ) : (
          <div>
            {dated.map((e) => (
              <EventCard key={e.id} event={e} headingLevel="h3" />
            ))}
            <div className="border-t border-ivory-edge" />
          </div>
        )}
      </div>
      {dated.length === 0 && <p className="mt-4 hidden text-sm text-ink-soft md:block">No scheduled events in {monthLabel(month)}.</p>}

      {undated.length > 0 && (
        <div className="mt-10 border-t-2 border-gold bg-ivory p-6">
          <h3 className="display display-sm text-navy">Date to be confirmed</h3>
          <ul className="mt-3 space-y-2">
            {undated.map((e) => (
              <li key={e.id}>
                <Link href={`/performances/${e.slug}`} className="link font-semibold">
                  {e.title}
                </Link>{" "}
                <span className="text-ink-soft">— {eventWhen(e).date}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-6 text-sm text-ink-soft">All times are Pacific time.</p>
    </div>
  );
}

/* ── List ──────────────────────────────────────────────────────── */
function ListView({ events, filtersActive }: { events: NwccEvent[]; filtersActive: boolean }) {
  return (
    <div className="mt-8">
      <h2 className="sr-only">Upcoming events</h2>
      {events.length === 0 ? (
        <div className="border border-dashed border-ivory-edge p-10 text-center">
          <p className="display display-sm text-navy">{filtersActive ? "No upcoming events match those filters." : "No events are scheduled right now."}</p>
          <p className="mt-2 text-ink-soft">
            Browse the{" "}
            <Link href="/calendar?view=past" className="link">
              past events
            </Link>{" "}
            or subscribe to announcements in the footer.
          </p>
        </div>
      ) : (
        <div>
          {events.map((e) => (
            <EventCard key={e.id} event={e} headingLevel="h3" />
          ))}
          <div className="border-t border-ivory-edge" />
        </div>
      )}
    </div>
  );
}

/* ── Past ──────────────────────────────────────────────────────── */
function PastView({ events, page, filterParams }: { events: NwccEvent[]; page: number; filterParams: Record<string, string> }) {
  const totalPages = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const slice = events.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  return (
    <div className="mt-8">
      <h2 className="sr-only">Past events</h2>
      {slice.length === 0 ? (
        <p className="border border-dashed border-ivory-edge p-10 text-center text-ink-soft">No past events match those filters.</p>
      ) : (
        <div>
          {slice.map((e) => (
            <EventCard key={e.id} event={e} headingLevel="h3" />
          ))}
          <div className="border-t border-ivory-edge" />
        </div>
      )}
      <Pagination path="/calendar" params={{ view: "past", ...filterParams }} page={current} totalPages={totalPages} label="Past events pagination" />
    </div>
  );
}
