import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { RegistrationBadge, StatusBadge } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { getPrograms, getSettings, registrationLive } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import type { Program } from "@/types";

export const metadata = pageMetadata({
  title: "Programs",
  description: "Chamber orchestra, choir, small-group string education, academic enrichment and summer strings from Northwest Collaborative Center in Kirkland, WA.",
  path: "/programs",
});

function ProgramCard({ program, index, live }: { program: Program; index: number; live: boolean }) {
  return (
    <li className="bg-paper">
      <Link href={`/programs/${program.slug}`} className="group grid h-full gap-0 sm:grid-cols-[2fr_3fr]">
        <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-64">
          <Photo src={program.image_url} alt={program.image_alt} zoom sizes="(min-width: 1024px) 30vw, (min-width: 640px) 40vw, 100vw" />
        </div>
        <div className="flex flex-col p-7">
          <p className="font-display text-sm font-semibold tracking-[0.2em] text-gold-ink">{String(index + 1).padStart(2, "0")}</p>
          <h2 className="display display-md mt-1 text-navy group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{program.title}</h2>
          <p className="mt-3 text-ink-soft">{program.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <StatusBadge status={program.status} />
            <RegistrationBadge status={program.registration_status} live={live} />
          </div>
          <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-semibold uppercase tracking-[0.12em] text-navy">
            Program details <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </li>
  );
}

export default async function ProgramsPage() {
  const [all, settings] = await Promise.all([getPrograms(), getSettings()]);
  const live = registrationLive(settings);
  const top = all.filter((p) => !p.parent_slug);
  const children = all.filter((p) => p.parent_slug);
  const enrichmentChildren = children.filter((c) => c.parent_slug === "enrichment");

  return (
    <>
      <PageHero
        eyebrow="Learn · play · serve"
        title="Programs"
        intro="Every NWCC program is volunteer-led and built around one idea: music should be accessible to everyone. Each program shows its current status honestly, so you always know what is running now."
      >
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/join" arrow>
            How to join
          </ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Ask a question
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="deep" labelledBy="program-list">
        <div className="container-x">
          <h2 id="program-list" className="sr-only">
            All programs
          </h2>
          <ul className="grid gap-px border border-ivory-edge bg-ivory-edge lg:grid-cols-2">
            {top.map((p, i) => (
              <ProgramCard key={p.id} program={p} index={i} live={live} />
            ))}
          </ul>
        </div>
      </Section>

      {enrichmentChildren.length > 0 && (
        <Section tone="ivory" labelledBy="enrichment-subjects">
          <div className="container-x">
            <p className="eyebrow mb-3">Inside Educational Enrichment</p>
            <h2 id="enrichment-subjects" className="display display-lg max-w-2xl text-navy">
              Subjects and supports
            </h2>
            <ul className="mt-10 grid gap-x-10 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
              {enrichmentChildren.map((c) => (
                <li key={c.id} className="border-t border-ivory-edge py-5">
                  <Link href={`/programs/${c.slug}`} className="group block">
                    <h3 className="display display-sm text-navy group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{c.title}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{c.tagline}</p>
                    <div className="mt-3">
                      <StatusBadge status={c.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}
    </>
  );
}
