import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { Icon } from "@/components/ui/Icon";
import { Notice, Section } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { Prose } from "@/components/ui/Prose";
import { findAnnouncement, getAnnouncements, getEvents } from "@/lib/data";
import { SEED } from "@/lib/data/seed";
import { siteUrl } from "@/lib/env";
import { clip, pageMetadata, SITE_NAME } from "@/lib/seo";
import { jsonLd } from "@/lib/utils";
import { formatPlainDate } from "@/lib/utils/dates";
import { ANNOUNCEMENT_CATEGORY_LABELS } from "@/types";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEED.announcements.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await findAnnouncement(slug);
  if (!a) return { title: "Announcement not found" };
  return pageMetadata({ title: a.title, description: clip(a.summary), path: `/announcements/${a.slug}`, image: a.image_url, type: "article" });
}

export default async function AnnouncementPage({ params }: Props) {
  const { slug } = await params;
  const a = await findAnnouncement(slug);
  if (!a) notFound();
  // Old Wix URLs (with punctuation / different casing) land on the canonical address.
  if (a.slug !== slug) permanentRedirect(`/announcements/${a.slug}`);

  const [all, events] = await Promise.all([getAnnouncements(), a.event_slug ? getEvents() : Promise.resolve([])]);
  const event = a.event_slug ? events.find((e) => e.slug === a.event_slug) : null;
  const more = all.filter((x) => x.id !== a.id && x.status === "published").slice(0, 3);

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    datePublished: a.published_on,
    description: clip(a.summary),
    image: a.image_url ?? undefined,
    mainEntityOfPage: `${siteUrl}/announcements/${a.slug}`,
    publisher: { "@type": "Organization", name: SITE_NAME },
  };

  return (
    <>
      <header className="border-b border-ivory-edge bg-ivory">
        <div className="container-x pb-10 pt-12 md:pb-14 md:pt-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-soft">
            <Link href="/announcements" className="link inline-flex items-center gap-1">
              <Icon name="chevronLeft" size={14} /> All announcements
            </Link>
          </nav>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-soft">
            <time dateTime={a.published_on}>{formatPlainDate(a.published_on)}</time>
            <Tag>{ANNOUNCEMENT_CATEGORY_LABELS[a.category]}</Tag>
            {a.is_newsletter && <Tag>Newsletter</Tag>}
          </p>
          <h1 className="display display-xl mt-4 max-w-4xl text-navy">{a.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-ink-soft md:text-xl">{a.summary}</p>
        </div>
      </header>

      <Section tone="paper" className="!py-12 md:!py-16">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            {a.status === "archived" && (
              <div className="mb-10">
                <Notice title="Archived announcement" tone="caution">
                  This post was published on {formatPlainDate(a.published_on)}. Dates, schedules and registration details may no longer be current. See the{" "}
                  <Link href="/calendar" className="link">
                    calendar
                  </Link>{" "}
                  and{" "}
                  <Link href="/join" className="link">
                    Join page
                  </Link>{" "}
                  for what is happening now.
                </Notice>
              </div>
            )}

            {a.image_url && (
              <figure className="mb-10">
                <div className="relative aspect-[16/10] w-full">
                  <Photo src={a.image_url} alt={a.image_alt} priority sizes="(min-width: 1024px) 48rem, 100vw" />
                </div>
              </figure>
            )}

            <Prose>{a.body}</Prose>

            {event && (
              <div className="mt-10 border-t-2 border-gold bg-ivory p-6">
                <p className="eyebrow">Related event</p>
                <p className="display display-sm mt-1 text-navy">{event.title}</p>
                <div className="mt-4">
                  <ButtonLink href={`/performances/${event.slug}`} variant="secondary" small arrow>
                    Event details
                  </ButtonLink>
                </div>
              </div>
            )}

            {a.links.length > 0 && (
              <div className="mt-10">
                <h2 className="display display-sm text-navy">Links from this post</h2>
                <ul className="mt-4 space-y-2">
                  {a.links.map((l) => (
                    <li key={l.url} className="flex items-start gap-2">
                      <Icon name="externalLink" size={16} className="mt-1.5 shrink-0 text-gold-ink" />
                      <TextLink href={l.url}>{l.label}</TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Section>

      {more.length > 0 && (
        <Section tone="deep" labelledBy="more-news" className="!py-12 md:!py-16">
          <div className="container-x">
            <h2 id="more-news" className="display display-md text-navy">
              More from NWCC
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {more.map((m) => (
                <li key={m.id} className="border-t-2 border-gold bg-paper p-6">
                  <p className="text-sm text-ink-soft">
                    <time dateTime={m.published_on}>{formatPlainDate(m.published_on)}</time>
                  </p>
                  <h3 className="display display-sm mt-2 text-navy">
                    <Link href={`/announcements/${m.slug}`} className="hover:underline hover:decoration-gold hover:underline-offset-4">
                      {m.title}
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
    </>
  );
}
