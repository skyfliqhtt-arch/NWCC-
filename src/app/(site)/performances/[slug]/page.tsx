import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice, PageHero, Section } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { Prose, renderInline } from "@/components/ui/Prose";
import { findEvent, getEvents } from "@/lib/data";
import { SEED } from "@/lib/data/seed";
import { siteUrl } from "@/lib/env";
import { clip, pageMetadata } from "@/lib/seo";
import { jsonLd } from "@/lib/utils";
import { eventWhen, isUpcoming } from "@/lib/utils/dates";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEED.events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = await findEvent(slug);
  if (!e) return { title: "Event not found" };
  return pageMetadata({ title: e.title, description: clip(e.summary || e.description), path: `/performances/${e.slug}`, image: e.image_url });
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const e = await findEvent(slug);
  if (!e) notFound();
  if (e.slug !== slug) permanentRedirect(`/performances/${e.slug}`);

  const when = eventWhen(e);
  const upcoming = isUpcoming(e);
  const all = await getEvents();
  const related = all.filter((x) => x.id !== e.id && x.event_type === "concert" && x.status !== "cancelled").sort((a, b) => Math.abs(+new Date(a.starts_at) - +new Date(e.starts_at)) - Math.abs(+new Date(b.starts_at) - +new Date(e.starts_at))).slice(0, 3);

  const mapsHref = e.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue_name ?? ""} ${e.address}`.trim())}` : null;

  const structured = e.date_approximate
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "Event",
        name: e.title,
        startDate: e.starts_at,
        endDate: e.ends_at ?? undefined,
        eventStatus: e.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        description: clip(e.summary || e.description, 300),
        image: e.image_url ?? undefined,
        url: `${siteUrl}/performances/${e.slug}`,
        location: e.venue_name
          ? { "@type": "Place", name: e.venue_name, address: e.address ?? undefined }
          : undefined,
        organizer: { "@type": "Organization", name: "Northwest Collaborative Center", url: siteUrl },
        performer: { "@type": "PerformingGroup", name: `NWCC ${e.ensemble}` },
      };

  return (
    <>
      <PageHero
        eyebrow={`${upcoming ? "Upcoming" : "Past"} · ${e.ensemble}`}
        title={e.title}
        intro={e.summary}
        aside={
          e.image_url ? (
            <div className="relative aspect-[4/3] w-full">
              <Photo src={e.image_url} alt={e.image_alt} priority sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          ) : undefined
        }
      >
        <div className="flex flex-wrap gap-4">
          {upcoming && !e.date_approximate && (
            <ButtonLink href={`/performances/${e.slug}/ics`} variant="secondary" small>
              <Icon name="calendar" size={16} /> Add to calendar
            </ButtonLink>
          )}
          <ButtonLink href="/calendar" variant="secondary" small>
            All events
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="paper" className="!py-14 md:!py-20">
        <div className="container-x grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <div className="space-y-12">
            {e.status === "cancelled" && (
              <Notice title="This event was cancelled" tone="caution">
                Please check the calendar for current events.
              </Notice>
            )}

            {e.description && <Prose>{e.description}</Prose>}

            {e.program.length > 0 && (
              <div>
                <h2 className="display display-md text-navy">Program</h2>
                <ol className="mt-5 divide-y divide-ivory-edge border-y border-ivory-edge">
                  {e.program.map((item, i) => (
                    <li key={i} className="py-3 text-ink-soft [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-2">
                      {renderInline(item, `p${i}`)}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {e.schedule.length > 0 && (
              <div>
                <h2 className="display display-md text-navy">Rehearsal &amp; performance schedule</h2>
                <ul className="mt-5 space-y-2">
                  {e.schedule.map((s) => (
                    <li key={s} className="flex gap-3 text-ink-soft">
                      <Icon name="clock" size={18} className="mt-1 shrink-0 text-gold-ink" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {e.media.length > 0 && (
              <div>
                <h2 className="display display-md text-navy">Recordings &amp; materials</h2>
                <ul className="mt-5 space-y-2">
                  {e.media.map((m) => (
                    <li key={m.url} className="flex items-start gap-3">
                      <Icon name="play" size={16} className="mt-1.5 shrink-0 text-gold-ink" />
                      <TextLink href={m.url}>{m.label}</TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(e.beneficiary || e.community_impact) && (
              <div className="border-t-2 border-gold bg-ivory p-6">
                <h2 className="display display-sm text-navy">Community impact</h2>
                {e.beneficiary && (
                  <p className="mt-3 text-ink-soft">
                    <strong className="text-navy">Beneficiary:</strong> {e.beneficiary}
                  </p>
                )}
                {e.community_impact && <p className="mt-2 text-ink-soft">{e.community_impact}</p>}
              </div>
            )}
          </div>

          <aside aria-label="Event details" className="self-start lg:sticky lg:top-28">
            <dl className="border-t-2 border-gold bg-ivory p-6">
              <div className="border-b border-ivory-edge pb-4">
                <dt className="eyebrow">Date</dt>
                <dd className="mt-1 text-ink">{when.date}</dd>
              </div>
              {when.time && (
                <div className="border-b border-ivory-edge py-4">
                  <dt className="eyebrow">Time</dt>
                  <dd className="mt-1 text-ink">
                    {when.time}
                    {e.call_time && <span className="block text-sm text-ink-soft">Musicians&rsquo; call time: {e.call_time}</span>}
                  </dd>
                </div>
              )}
              {e.venue_name && (
                <div className="border-b border-ivory-edge py-4 last:border-b-0 last:pb-0">
                  <dt className="eyebrow">Venue</dt>
                  <dd className="mt-1 text-ink">
                    {e.venue_name}
                    {e.address && <span className="block text-sm text-ink-soft">{e.address}</span>}
                    {mapsHref && (
                      <span className="mt-2 block">
                        <TextLink href={mapsHref}>Open in maps</TextLink>
                      </span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="deep" labelledBy="related-h" className="!py-12 md:!py-16">
          <div className="container-x">
            <h2 id="related-h" className="display display-md text-navy">
              Other concerts
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.id} className="border-t-2 border-gold bg-paper p-6">
                  <p className="eyebrow">{eventWhen(r).date}</p>
                  <h3 className="display display-sm mt-2 text-navy">
                    <Link href={`/performances/${r.slug}`} className="hover:underline hover:decoration-gold hover:underline-offset-4">
                      {r.title}
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />}
    </>
  );
}
