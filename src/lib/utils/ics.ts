import { siteUrl } from "@/lib/env";
import type { NwccEvent } from "@/types";
import { eventEnd, toIcsUtc } from "./dates";

// Minimal RFC 5545 writer. All timestamps are written in UTC so no VTIMEZONE block is needed.

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Folds long lines at 73 characters (well under the 75-octet limit even for most non-ASCII text). */
function fold(line: string): string {
  const chars = Array.from(line);
  if (chars.length <= 73) return line;
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += 73) out.push(chars.slice(i, i + 73).join(""));
  return out.join("\r\n ");
}

/** Events with only an approximate date are left out: a calendar entry would need a precise time. */
export function icsEligible(events: NwccEvent[]): NwccEvent[] {
  return events.filter((e) => !e.date_approximate);
}

export function buildIcs(events: NwccEvent[], calendarName = "Northwest Collaborative Center"): string {
  const host = new URL(siteUrl).host;
  const stamp = toIcsUtc(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Northwest Collaborative Center//Website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(calendarName)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
  ];
  for (const e of icsEligible(events)) {
    const location = [e.venue_name, e.address].filter(Boolean).join(", ");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.slug}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${toIcsUtc(new Date(e.starts_at))}`,
      `DTEND:${toIcsUtc(eventEnd(e))}`,
      `SUMMARY:${escapeText(e.title)}`,
      `DESCRIPTION:${escapeText(`${e.summary}\n\nDetails: ${siteUrl}/performances/${e.slug}`)}`,
      ...(location ? [`LOCATION:${escapeText(location)}`] : []),
      `URL:${siteUrl}/performances/${e.slug}`,
      `STATUS:${e.status === "cancelled" ? "CANCELLED" : "CONFIRMED"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function icsResponse(body: string, filename: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=0, s-maxage=300",
    },
  });
}
