import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section } from "@/components/ui/Layout";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Photo } from "@/components/ui/Photo";
import { getPastEvents, getUpcomingEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { dateParts, eventWhen } from "@/lib/utils/dates";

export const metadata = pageMetadata({
  title: "Performances & Archive",
  description: "Upcoming concerts and the archive of past Northwest Collaborative Center performances, with programs, recordings and community impact.",
  path: "/performances",
});

const PAGE_SIZE = 9;

type SP = Promise<{ year?: string; page?: string }>;

export default async function PerformancesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);

  const years = [...new Set(past.map((e) => dateParts(e.starts_at).year))].sort((a, b) => b - a);
  const year = years.includes(Number(sp.year)) ? Number(sp.year) : null;
  const shown = year ? past.filter((e) => dateParts(e.starts_at).year === year) : past;

  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, parseInt(sp.page ?? "1", 10) || 1), totalPages);
  const slice = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageHero
        eyebrow="Concerts & community"
        title="Performances"
        intro="NWCC musicians perform for senior-living communities, churches, schools and causes across the Eastside and Seattle. Past concerts move into the archive automatically."
      >
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/calendar" arrow>
            Open the calendar
          </ButtonLink>
          <ButtonLink href="/contact#perform" variant="secondary">
            Invite NWCC to perform
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="paper" labelledBy="upcoming-h" className="!py-12 md:!py-16">
        <div className="container-x">
          <h2 id="upcoming-h" className="display display-lg text-navy">
            Coming up
          </h2>
          <div className="mt-8">
            {upcoming.length === 0 ? (
              <p className="border border-dashed border-ivory-edge p-8 text-ink-soft">No concerts are scheduled right now. The archive below shows what we have performed so far.</p>
            ) : (
              <>
                {upcoming.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
                <div className="border-t border-ivory-edge" />
              </>
            )}
          </div>
        </div>
      </Section>

      <Section id="archive" tone="deep" labelledBy="archive-h">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Archive</p>
              <h2 id="archive-h" className="display display-lg text-navy">
                Past performances
              </h2>
            </div>
            {years.length > 1 && (
              <nav aria-label="Filter archive by year">
                <ul className="flex flex-wrap gap-2 text-sm font-semibold">
                  <li>
                    <Link href="/performances#archive" aria-current={year === null ? "true" : undefined} className={cn("inline-flex border px-3 py-1.5", year === null ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy")}>
                      All years
                    </Link>
                  </li>
                  {years.map((y) => (
                    <li key={y}>
                      <Link href={`${buildHref("/performances", { year: y })}#archive`} aria-current={year === y ? "true" : undefined} className={cn("inline-flex border px-3 py-1.5", year === y ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy")}>
                        {y}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          {slice.length === 0 ? (
            <p className="mt-10 border border-dashed border-ivory-edge bg-paper p-10 text-center text-ink-soft">The archive is empty for now.</p>
          ) : (
            <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {slice.map((e) => {
                const when = eventWhen(e);
                const recordings = e.media.length;
                return (
                  <li key={e.id} className="group relative">
                    <div className="relative aspect-[4/3]">
                      <Photo src={e.image_url} alt={e.image_alt} zoom sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
                    </div>
                    <p className="eyebrow mt-5">{when.date}</p>
                    <h3 className="display display-sm mt-1 text-navy">
                      <Link href={`/performances/${e.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-none group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
                        {e.title}
                      </Link>
                    </h3>
                    {e.venue_name && <p className="mt-1 text-sm text-ink-soft">{e.venue_name}</p>}
                    {e.summary && <p className="mt-3 text-[0.95rem] text-ink-soft">{e.summary}</p>}
                    {recordings > 0 && (
                      <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-navy">
                        <Icon name="play" size={14} /> {recordings} {recordings === 1 ? "recording" : "recordings"}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination path="/performances" params={{ year: year ?? undefined }} page={page} totalPages={totalPages} label="Archive pagination" />
        </div>
      </Section>
    </>
  );
}
