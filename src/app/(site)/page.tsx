import type { Metadata } from "next";
import {
  AlumniShowcase,
  Hero,
  ImpactStrip,
  LibraryTeaser,
  Mission,
  PerformanceHighlights,
  ProgramsGrid,
  SupportBand,
  UpcomingEvents,
  type ImpactTile,
} from "@/components/home/HomeSections";
import { getAlumni, getImpactMetrics, getMusicItems, getPastEvents, getPrograms, getUpcomingEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({ title: "Northwest Collaborative Center — We Bring Music and Education to All", path: "/" }),
  title: { absolute: "Northwest Collaborative Center — We Bring Music and Education to All" },
};

export default async function HomePage() {
  const [upcoming, past, programs, metrics, alumni, music] = await Promise.all([
    getUpcomingEvents(),
    getPastEvents(),
    getPrograms(),
    getImpactMetrics(),
    getAlumni(),
    getMusicItems(),
  ]);

  const featuredPrograms = programs.filter((p) => !p.parent_slug && p.kind !== "special");
  const concerts = past.filter((e) => e.event_type === "concert");
  const highlights = [...concerts.filter((e) => e.image_url), ...concerts.filter((e) => !e.image_url)].slice(0, 3);

  // Figures counted directly from the site's own records (never invented).
  const derived: ImpactTile[] = [
    { key: "concerts", value: String(concerts.length), label: "Concerts in our archive", caption: "Community and collaborative concerts documented on this site." },
    {
      key: "programs",
      value: String(programs.filter((p) => !p.parent_slug && (p.status === "active" || p.status === "recruiting")).length),
      label: "Programs open now",
      caption: "Active or recruiting this season.",
    },
  ];

  return (
    <>
      <Hero next={upcoming[0] ?? null} />
      <UpcomingEvents events={upcoming.slice(0, 3)} />
      <Mission />
      <ProgramsGrid programs={featuredPrograms} />
      <ImpactStrip metrics={metrics} derived={derived} />
      <PerformanceHighlights events={highlights} />
      <AlumniShowcase alumni={alumni} />
      <LibraryTeaser items={music.slice(0, 4)} />
      <SupportBand />
    </>
  );
}
