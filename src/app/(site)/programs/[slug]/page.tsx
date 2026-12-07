import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { RegistrationBadge, StatusBadge } from "@/components/ui/Badges";
import { PageHero, Section } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { Prose } from "@/components/ui/Prose";
import { getPrograms, getSettings, registrationLive, str } from "@/lib/data";
import { clip, pageMetadata } from "@/lib/seo";
import { SEED } from "@/lib/data/seed";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEED.programs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = (await getPrograms()).find((p) => p.slug === slug);
  if (!program) return { title: "Program not found" };
  return pageMetadata({ title: program.title, description: clip(program.summary || program.tagline), path: `/programs/${program.slug}`, image: program.image_url });
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const [programs, settings] = await Promise.all([getPrograms(), getSettings()]);
  const program = programs.find((p) => p.slug === slug);
  if (!program) notFound();

  const parent = program.parent_slug ? programs.find((p) => p.slug === program.parent_slug) : null;
  const children = programs.filter((p) => p.parent_slug === program.slug);
  const email = program.contact_email ?? str(settings, "contact.email");

  const facts: { label: string; value: string }[] = [
    program.audience && { label: "Who it is for", value: program.audience },
    program.eligibility && { label: "Eligibility", value: program.eligibility },
    program.instruments && { label: "Instruments", value: program.instruments },
    program.schedule && { label: "Schedule", value: program.schedule },
    program.location && { label: "Location", value: program.location },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <PageHero
        eyebrow={parent ? `${parent.title} · Program` : "Program"}
        title={program.title}
        intro={program.tagline}
        aside={
          program.image_url ? (
            <div className="relative aspect-[4/3] w-full">
              <Photo src={program.image_url} alt={program.image_alt} priority sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={program.status} />
          <RegistrationBadge status={program.registration_status} live={registrationLive(settings)} />
        </div>
      </PageHero>

      <Section tone="paper" className="!py-14 md:!py-20">
        <div className="container-x grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <div>
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-soft">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/programs" className="link">
                    Programs
                  </Link>
                </li>
                {parent && (
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true">/</span>
                    <Link href={`/programs/${parent.slug}`} className="link">
                      {parent.title}
                    </Link>
                  </li>
                )}
                <li className="flex items-center gap-2" aria-current="page">
                  <span aria-hidden="true">/</span>
                  {program.title}
                </li>
              </ol>
            </nav>

            <Prose>{program.description}</Prose>

            {program.objectives.length > 0 && (
              <div className="mt-12">
                <h2 className="display display-md text-navy">What students work toward</h2>
                <ul className="mt-5 space-y-3">
                  {program.objectives.map((o) => (
                    <li key={o} className="flex gap-3 text-ink-soft">
                      <Icon name="check" size={20} className="mt-0.5 shrink-0 text-gold-ink" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {children.length > 0 && (
              <div className="mt-12">
                <h2 className="display display-md text-navy">Within this program</h2>
                <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {children.map((c) => (
                    <li key={c.id} className="border-t border-ivory-edge py-4">
                      <Link href={`/programs/${c.slug}`} className="group block">
                        <p className="display display-sm text-navy group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{c.title}</p>
                        <p className="mt-1 text-sm text-ink-soft">{c.tagline}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside aria-label="Program facts" className="space-y-8 self-start lg:sticky lg:top-28">
            {facts.length > 0 && (
              <dl className="border-t-2 border-gold bg-ivory p-6">
                {facts.map((f) => (
                  <div key={f.label} className="border-b border-ivory-edge py-4 first:pt-0 last:border-b-0 last:pb-0">
                    <dt className="eyebrow">{f.label}</dt>
                    <dd className="mt-1 text-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {program.contribution_note && (
              <p className="border-l-4 border-navy bg-ivory p-5 text-[0.97rem] text-ink-soft">{program.contribution_note}</p>
            )}
            <div className="space-y-3">
              <ButtonLink href="/join" arrow className="w-full justify-center">
                Join or register
              </ButtonLink>
              {email && (
                <ButtonLink href={`mailto:${email}`} variant="secondary" className="w-full justify-center">
                  Email about this program
                </ButtonLink>
              )}
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
