import type { MetadataRoute } from "next";
import { getAnnouncements, getEvents, getPrograms } from "@/lib/data";
import { siteUrl } from "@/lib/env";

export const revalidate = 3600;

const STATIC_ROUTES = [
  "/",
  "/about",
  "/programs",
  "/announcements",
  "/calendar",
  "/performances",
  "/gallery",
  "/leadership",
  "/service",
  "/join",
  "/donate",
  "/alumni",
  "/music-library",
  "/contact",
  "/privacy",
  "/accessibility",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, announcements, events] = await Promise.all([getPrograms(), getAnnouncements(), getEvents()]);
  return [
    ...STATIC_ROUTES.map((path) => ({ url: `${siteUrl}${path === "/" ? "" : path}`, changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.7 })),
    ...programs.map((p) => ({ url: `${siteUrl}/programs/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...announcements.map((a) => ({ url: `${siteUrl}/announcements/${a.slug}`, lastModified: a.published_on, changeFrequency: "yearly" as const, priority: a.status === "archived" ? 0.3 : 0.5 })),
    ...events.map((e) => ({ url: `${siteUrl}/performances/${e.slug}`, lastModified: e.starts_at, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
