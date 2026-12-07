import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { ButtonLink } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badges";
import { Icon } from "@/components/ui/Icon";
import { Section, SectionHeading, Staff } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/utils";
import { eventWhen } from "@/lib/utils/dates";
import type { AlumniProfile, ImpactMetric, MusicItem, NwccEvent, Program } from "@/types";

/* ── B. Hero ──────────────────────────────────────────────────── */
export function Hero({ next }: { next: NwccEvent | null }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-ivory">
      <Staff className="top-24 hidden lg:block" />
      <div className="container-x relative grid gap-12 pb-14 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
        <div>
          <p className="eyebrow rise mb-5">Kirkland, Washington · 501(c)(3) nonprofit</p>
          <h1 id="hero-title" className="display display-xl rise rise-2 text-navy">
            Bringing <em className="font-medium italic text-navy-mid">Music</em> and Education to All.
          </h1>
          <p className="rise rise-3 mt-7 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">
            NWCC is an all-volunteer community of young musicians. We make music education accessible, rehearse and perform together, and
            share live music with neighbors who might not otherwise hear it — while students learn to teach, lead and serve.
          </p>
          <div className="rise rise-4 mt-9 flex flex-wrap gap-4">
            <ButtonLink href="/programs" arrow>
              Explore our programs
            </ButtonLink>
            <ButtonLink href="/join" variant="secondary">
              Become part of NWCC
            </ButtonLink>
          </div>
        </div>

        <div className="rise rise-3 relative">
          <div className="absolute -bottom-4 -right-4 hidden h-full w-full border border-gold md:block" aria-hidden="true" />
          <div className="relative aspect-[4/3] w-full md:aspect-[5/4]">
            <Photo
              src="https://static.wixstatic.com/media/d6d5ff_00661df3e89046f19d939a8b5364bb91~mv2.jpg"
              alt="NWCC's young chamber ensemble stands with their conductor in a sanctuary, in front of an audience seated in pews."
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
            />
          </div>
        </div>
      </div>

      {next && (
        <div className="relative border-y border-ivory-edge bg-paper">
          <div className="container-x flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.97rem]">
              <span className="eyebrow mr-3">Next up</span>
              <span className="font-semibold text-navy">{next.title}</span>
              <span className="text-ink-soft">
                {" "}
                — {eventWhen(next).date}
                {eventWhen(next).time ? `, ${eventWhen(next).time}` : ""}
                {next.venue_name ? ` · ${next.venue_name}` : ""}
              </span>
            </p>
            <Link href={`/performances/${next.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-navy hover:underline">
              Details <Icon name="arrow" size={15} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

/* ── C. Upcoming performances ─────────────────────────────────── */
export function UpcomingEvents({ events }: { events: NwccEvent[] }) {
  return (
    <Section labelledBy="upcoming-title" tone="paper">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="On the program" title="Upcoming performances" id="upcoming-title" />
          <ButtonLink href="/calendar" variant="secondary" small arrow>
            Full calendar
          </ButtonLink>
        </div>
        <div className="mt-10">
          {events.length > 0 ? (
            events.map((e) => <EventCard key={e.id} event={e} />)
          ) : (
            <div className="border-t border-ivory-edge py-10">
              <p className="display display-sm text-navy">No concerts are scheduled right now.</p>
              <p className="mt-2 max-w-xl text-ink-soft">
                New dates are added as soon as venues confirm. Subscribe below for announcements, or browse the{" "}
                <Link href="/performances#archive" className="link">
                  performance archive
                </Link>
                .
              </p>
            </div>
          )}
          <div className="border-t border-ivory-edge" />
        </div>
      </div>
    </Section>
  );
}

/* ── D. Mission ───────────────────────────────────────────────── */
export function Mission() {
  return (
    <Section labelledBy="mission-title" tone="ivory">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="relative aspect-[4/5] w-full max-w-md justify-self-center lg:justify-self-start">
          <Photo
            src="https://static.wixstatic.com/media/d6d5ff_5260bbbc7e3c4546b5bef79a4a749fd2~mv2.jpg"
            alt="Young string players read from scores during a group rehearsal in a community room."
            sizes="(min-width: 1024px) 38vw, 90vw"
          />
          <div className="absolute -left-4 -top-4 hidden h-24 w-24 border-l border-t border-gold sm:block" aria-hidden="true" />
        </div>
        <div>
          <p className="eyebrow mb-4">Our mission</p>
          <h2 id="mission-title" className="display display-lg text-navy">
            Music should be accessible to everyone, regardless of who you are.
          </h2>
          <div className="mt-7 space-y-5 text-lg text-ink-soft">
            <p>
              NWCC is committed to increasing educational access for socioeconomically disadvantaged youth, primarily through music. We
              offer weekly lessons and chamber music for young people with and without financial needs or disabilities, in an inclusive
              environment where everyone can express themselves and contribute to the ensemble.
            </p>
            <p>
              Our students don&rsquo;t only play: many go on to volunteer and teach new students, organize concerts with community
              partners, and lead projects of their own — all funded entirely by public donations and powered by volunteers.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href="/about" variant="secondary" arrow>
              About NWCC
            </ButtonLink>
            <ButtonLink href="/leadership" variant="secondary">
              Meet the leadership
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ── E. Programs ──────────────────────────────────────────────── */
export function ProgramsGrid({ programs }: { programs: Program[] }) {
  return (
    <Section labelledBy="programs-title" tone="deep">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Learn · play · serve" title="Our programs" id="programs-title" intro="Chamber music, choir, small-group string education and academic enrichment — each one open about its current status." />
          <ButtonLink href="/programs" variant="secondary" small arrow>
            All programs
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-px border border-ivory-edge bg-ivory-edge sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((p, i) => (
            <li key={p.id} className="bg-paper">
              <Link href={`/programs/${p.slug}`} className="group flex h-full flex-col">
                <div className="relative aspect-[4/3]">
                  <Photo src={p.image_url} alt={p.image_alt} zoom sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-display text-sm font-semibold tracking-[0.2em] text-gold-ink">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="display display-sm mt-1 text-navy">{p.title}</h3>
                  <p className="mt-3 flex-1 text-[0.95rem] text-ink-soft">{p.tagline}</p>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <StatusBadge status={p.status} />
                    <Icon name="arrow" size={18} className="text-navy transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ── F. Impact ────────────────────────────────────────────────── */
export type ImpactTile = { key: string; value: string; label: string; caption?: string; source?: string | null };

export function ImpactStrip({ metrics, derived }: { metrics: ImpactMetric[]; derived: ImpactTile[] }) {
  const tiles: ImpactTile[] = [
    ...metrics.map((m) => ({ key: m.slug, value: m.value, label: m.label, caption: m.caption, source: m.source })),
    ...derived,
  ];
  return (
    <Section labelledBy="impact-title" tone="navy">
      <div className="container-x">
        <SectionHeading
          eyebrow="Impact"
          title="What a volunteer community adds up to"
          id="impact-title"
          intro="Every figure here was published by NWCC or counted directly from the records on this site. Anything not yet verified stays off the page."
        />
        <dl className="mt-12 grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.slice(0, 4).map((t) => (
            <div key={t.key} className="flex flex-col bg-navy-deep p-7">
              <dt className="order-2 mt-3 text-sm font-semibold uppercase tracking-[0.12em] text-gold-soft">{t.label}</dt>
              <dd className="order-1 display text-6xl text-white">{t.value}</dd>
              {t.caption && <dd className="mt-3 text-sm leading-relaxed text-periwinkle-soft">{t.caption}</dd>}
              {t.source && <dd className="mt-2 text-xs text-periwinkle-soft/80">Source: {t.source}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

/* ── G. Performance highlights ────────────────────────────────── */
export function PerformanceHighlights({ events }: { events: NwccEvent[] }) {
  return (
    <Section labelledBy="highlights-title" tone="ivory">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="From the archive" title="Performance highlights" id="highlights-title" intro="Concerts for senior-living communities, churches and causes we care about." />
          <ButtonLink href="/performances" variant="secondary" small arrow>
            Performance archive
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {events.map((e) => (
            <li key={e.id}>
              <Link href={`/performances/${e.slug}`} className="group block">
                <div className="relative aspect-[4/3]">
                  <Photo src={e.image_url} alt={e.image_alt} zoom sizes="(min-width: 768px) 33vw, 100vw" />
                </div>
                <p className="eyebrow mt-5">{eventWhen(e).date}</p>
                <h3 className="display display-sm mt-1 text-navy group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{e.title}</h3>
                {e.venue_name && <p className="mt-1 text-sm text-ink-soft">{e.venue_name}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ── H. Alumni showcase ───────────────────────────────────────── */
export function AlumniShowcase({ alumni }: { alumni: AlumniProfile[] }) {
  return (
    <Section labelledBy="alumni-title" tone="deep">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Alumni network"
            title="Where NWCC musicians go next"
            id="alumni-title"
            intro="Explore where former members studied and what they do now — or add your own story. Profiles are opt-in and reviewed before they appear."
          />
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href="/alumni" arrow>
              Explore the network
            </ButtonLink>
            <ButtonLink href="/alumni#share" variant="secondary">
              Share your story
            </ButtonLink>
          </div>
        </div>
        <div>
          {alumni.length > 0 ? (
            <ul className="space-y-4">
              {alumni.slice(0, 3).map((a) => (
                <li key={a.id} className="border border-ivory-edge bg-paper p-6">
                  <p className="display display-sm text-navy">{a.display_name}</p>
                  <p className="mt-1 text-ink-soft">
                    {a.university}
                    {a.graduation_year ? ` · ${a.graduation_year}` : ""}
                    {a.major ? ` · ${a.major}` : ""}
                  </p>
                  {a.reflection && <p className="mt-3 border-l-2 border-gold pl-4 italic text-ink-soft">“{a.reflection}”</p>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="relative overflow-hidden border border-ivory-edge bg-paper p-8">
              <Icon name="globe" size={34} className="text-gold" />
              <p className="display display-sm mt-4 text-navy">The map is waiting for its first pin.</p>
              <p className="mt-3 text-ink-soft">
                We&rsquo;re just starting to gather alumni stories. If you played or sang with NWCC and you&rsquo;re 18 or older, we&rsquo;d love to
                put your university on the map.
              </p>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

/* ── I. Music library ─────────────────────────────────────────── */
export function LibraryTeaser({ items }: { items: MusicItem[] }) {
  return (
    <Section labelledBy="library-title" tone="paper">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Free resources"
            title="The NWCC Music Library"
            id="library-title"
            intro="A curated doorway to free, legally shared sheet music on IMSLP — search by composer, instrument, ensemble or period, with licensing notes on every entry."
          />
          <div className="mt-8">
            <ButtonLink href="/music-library" arrow>
              Browse the library
            </ButtonLink>
          </div>
        </div>
        <ul className="divide-y divide-ivory-edge border-y border-ivory-edge">
          {items.map((m) => (
            <li key={m.id} className="flex items-baseline justify-between gap-4 py-4">
              <div>
                <p className="font-display text-xl font-semibold text-navy">{m.title}</p>
                <p className="text-sm text-ink-soft">
                  {m.composer} · {m.instrumentation}
                </p>
              </div>
              <span className="badge shrink-0 text-ink-soft">{m.period}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ── J. Support ───────────────────────────────────────────────── */
export function SupportBand() {
  const ways = [
    { icon: "heart", title: "Give", text: "Your gift supports accessible music education, instruction and community concerts.", href: "/donate", cta: "Donate" },
    { icon: "music", title: "Host a concert", text: "Senior living, schools, churches and nonprofits can invite NWCC to perform.", href: "/contact#perform", cta: "Invite us" },
    { icon: "users", title: "Volunteer & join", text: "Play, sing, teach, or help run the organization. Students lead here.", href: "/join", cta: "Get involved" },
  ] as const;
  return (
    <Section labelledBy="support-title" tone="navy">
      <div className="container-x">
        <SectionHeading eyebrow="Support NWCC" title="Help us bring music to more people" id="support-title" />
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {ways.map((w) => (
            <li key={w.title} className="border-t border-gold-soft/60 pt-6">
              <Icon name={w.icon} size={28} className="text-gold-soft" />
              <h3 className="display display-sm mt-4 text-white">{w.title}</h3>
              <p className="mt-3 text-periwinkle-soft">{w.text}</p>
              <Link href={w.href} className={cn("mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-gold-soft hover:text-white")}>
                {w.cta} <Icon name="arrow" size={15} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
