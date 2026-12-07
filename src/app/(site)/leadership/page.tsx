import Link from "next/link";
import { StatusBadge } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section, SubNav } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { getPeople, getSettings, getTeams, str } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import type { Person } from "@/types";

export const metadata = pageMetadata({
  title: "Leadership & Teams",
  description: "The NWCC board of directors, team leads and the student-led teams that run the organization.",
  path: "/leadership",
});

function PersonCard({ person }: { person: Person }) {
  return (
    <li className="border-t-2 border-gold bg-paper p-6">
      {person.photo_url && (
        <div className="relative mb-5 aspect-square w-28">
          <Photo src={person.photo_url} alt={person.photo_alt ?? `Portrait of ${person.name}`} sizes="7rem" />
        </div>
      )}
      <h3 className="display display-sm text-navy">{person.name}</h3>
      <p className="mt-1 text-sm font-semibold uppercase tracking-[0.1em] text-gold-ink">{person.title}</p>
      {person.bio && <p className="mt-3 text-[0.95rem] text-ink-soft">{person.bio}</p>}
    </li>
  );
}

export default async function LeadershipPage() {
  const [people, teams, settings] = await Promise.all([getPeople(), getTeams(), getSettings()]);
  const email = str(settings, "contact.email");
  const board = people.filter((p) => p.kind === "board");
  const leads = people.filter((p) => p.kind === "team_lead");

  return (
    <>
      <PageHero
        eyebrow="Who runs NWCC"
        title="Leadership & teams"
        intro="NWCC is all-volunteer. Adults on the board and as team leads guide the organization, and student-led teams do much of the work of planning, teaching and performing."
      />
      <SubNav current="/leadership" />

      <Section id="board" tone="paper" labelledBy="board-h">
        <div className="container-x">
          <p className="eyebrow mb-3">Governance</p>
          <h2 id="board-h" className="display display-lg text-navy">
            Board of directors
          </h2>
          {board.length === 0 ? (
            <p className="mt-8 border border-dashed border-ivory-edge p-8 text-ink-soft">Board information will be published here soon.</p>
          ) : (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {board.map((p) => (
                <PersonCard key={p.id} person={p} />
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section id="teams" tone="deep" labelledBy="teams-h">
        <div className="container-x">
          <p className="eyebrow mb-3">Student & volunteer leadership</p>
          <h2 id="teams-h" className="display display-lg max-w-3xl text-navy">
            Teams
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-ink-soft">
            Each team has a clear job, and most welcome new volunteers. Students are encouraged to try leading — that is a core part of NWCC&rsquo;s mission.
          </p>

          <ul className="mt-12 grid gap-8 md:grid-cols-2">
            {teams.map((t) => {
              const teamLeads = leads.filter((l) => l.team_slug === t.slug);
              return (
                <li key={t.id} className="flex flex-col border-t-2 border-gold bg-paper p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="display display-md text-navy">{t.name}</h3>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="mt-3 text-ink-soft">{t.summary}</p>
                  {t.responsibilities.length > 0 && (
                    <ul className="mt-5 space-y-2">
                      {t.responsibilities.map((r) => (
                        <li key={r} className="flex gap-3 text-[0.95rem] text-ink-soft">
                          <Icon name="check" size={18} className="mt-0.5 shrink-0 text-gold-ink" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  )}
                  {teamLeads.length > 0 && (
                    <p className="mt-5 text-sm text-ink-soft">
                      <span className="font-semibold text-navy">{teamLeads.length > 1 ? "Leads" : "Lead"}:</span> {teamLeads.map((l) => `${l.name} (${l.title})`).join("; ")}
                    </p>
                  )}
                  {t.opportunities && <p className="mt-auto border-t border-ivory-edge pt-5 text-sm text-ink-soft">{t.opportunities}</p>}
                </li>
              );
            })}
          </ul>

          <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-ivory-edge pt-8">
            <p className="max-w-xl text-ink-soft">Want to lead a team or start a project? We would love to hear from you.</p>
            <ButtonLink href="/join" arrow>
              Join NWCC
            </ButtonLink>
            {email && (
              <ButtonLink href={`mailto:${email}`} variant="secondary">
                Email us
              </ButtonLink>
            )}
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            Looking for student service recognition? See{" "}
            <Link href="/service" className="link">
              volunteer recognition
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
