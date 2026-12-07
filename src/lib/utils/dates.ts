import type { NwccEvent } from "@/types";

/** NWCC is in Washington State; every event time is shown in Pacific time regardless of the server's zone. */
export const TZ = "America/Los_Angeles";

const GRACE_MS = 3 * 60 * 60 * 1000; // an event with no end time counts as 'upcoming' until 3 h after it starts

export function eventEnd(e: Pick<NwccEvent, "starts_at" | "ends_at">): Date {
  return e.ends_at ? new Date(e.ends_at) : new Date(new Date(e.starts_at).getTime() + GRACE_MS);
}

/** Past events automatically move into the archive: no manual step. */
export function isUpcoming(e: Pick<NwccEvent, "starts_at" | "ends_at" | "status">, now = new Date()): boolean {
  return e.status !== "cancelled" && eventEnd(e) >= now;
}

export function formatDate(iso: string, style: "long" | "medium" | "short" | "weekday" = "long"): string {
  const d = new Date(iso);
  const opts: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", year: "numeric", month: "long", day: "numeric" }
      : style === "medium"
        ? { year: "numeric", month: "long", day: "numeric" }
        : style === "weekday"
          ? { weekday: "short", month: "short", day: "numeric" }
          : { month: "short", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", { ...opts, timeZone: TZ }).format(d);
}

/** For calendar dates with no time (e.g. announcement publication dates stored as YYYY-MM-DD). */
export function formatPlainDate(ymd: string, style: "long" | "medium" = "long"): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: style === "long" ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(date);
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ, timeZoneName: "short" }).format(
    new Date(iso),
  );
}

/** Human 'when' for an event, honoring approximate dates. */
export function eventWhen(e: NwccEvent): { date: string; time: string | null } {
  if (e.date_approximate && e.date_label) return { date: e.date_label, time: null };
  return { date: formatDate(e.starts_at, "long"), time: formatTime(e.starts_at) };
}

export function dateParts(iso: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(
    new Date(iso),
  );
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function monthKey(iso: string): string {
  const { year, month } = dateParts(iso);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isMonthKey(v: string | undefined): v is string {
  return !!v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

const wallClock = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function wallParts(ms: number) {
  const parts = wallClock.formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") % 24, minute: get("minute"), second: get("second") };
}

/** `datetime-local` value (YYYY-MM-DDTHH:mm, read as Pacific time) → UTC ISO string. Null when not a valid date. */
export function pacificLocalToIso(local: string): string | null {
  const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const offset = (ms: number) => {
    const w = wallParts(ms);
    return Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - ms;
  };
  let utc = guess - offset(guess);
  utc = guess - offset(utc); // second pass settles times near a daylight-saving change
  const out = new Date(utc);
  return Number.isNaN(out.getTime()) ? null : out.toISOString();
}

/** UTC ISO string → `datetime-local` value in Pacific time. */
export function isoToPacificLocal(iso: string): string {
  const w = wallParts(new Date(iso).getTime());
  const p = (n: number) => String(n).padStart(2, "0");
  return `${w.year}-${p(w.month)}-${p(w.day)}T${p(w.hour)}:${p(w.minute)}`;
}

/** ICS timestamps are UTC: YYYYMMDDTHHMMSSZ */
export function toIcsUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
