import Link from "next/link";
import { RegistrationBadge, StatusBadge } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice, PageHero, Section } from "@/components/ui/Layout";
import { getPrograms, getSettings, getTeams, str } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Join NWCC",
  description: "Register for NWCC chamber orchestra, choir and programs, or volunteer to teach and help lead.",
  path: "/join",
});

export default async function JoinPage() {
  const [settings, programs, teams] = await Promise.all([getSettings(), getPrograms(), getTeams()]);
  const status = str(settings, "registration.status") ?? "unconfirmed";
  const formUrl = str(settings, "registration.official_url");
  const season = str(settings, "registration.season_label");
  const note = str(settings, "registration.public_note");
  const email = str(settings, "contact.email");
  const open = status === "open" && Boolean(formUrl);

  const joinable = programs.filter((p) => !p.parent_slug && p.status !== "historical");
  const recruitingTeams = teams.filter((t) => t.status === "recruiting" || t.status === "active");

  return (
    <>
      <PageHero
        eyebrow={season ? `${season} season` : "Join us"}
        title="Become part of NWCC"
        intro="Play, sing, teach or help lead. NWCC welcomes young people with and without financial needs or disabilities, in an inclusive, volunteer-run community."
      />

      <Section tone="paper" labelledBy="register-h" className="!py-14 md:!py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-3">Registration</p>
            <h2 id="register-h" className="display display-lg text-navy">
              {open ? "Registration is open" : status === "closed" ? "Registration is closed for now" : "Registration details are being confirmed"}
            </h2>
            <div className="mt-6 space-y-4 text-lg text-ink-soft">
              {open ? (
                <p>
                  Use the official form to register{season ? ` for the ${season} season` : ""}. One form covers chamber and choir. If you are not sure which program fits, write to us first.
                </p>
              ) : status === "closed" ? (
                <p>We are not taking new registrations right now. Write to us to ask about openings or the next registration period.</p>
              ) : (
                <p>
                  We are confirming the registration form and dates{season ? ` for ${season}` : ""} so that no one signs up through an out-of-date link. Please email us and we will send the right form.
                </p>
              )}
              {note && <p>{note}</p>}
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              {open && formUrl && (
                <ButtonLink href={formUrl} arrow>
                  Open the registration form
                </ButtonLink>
              )}
              {email && (
                <ButtonLink href={`mailto:${email}?subject=NWCC%20registration`} variant={open ? "secondary" : "primary"}>
                  <Icon name="mail" size={16} /> Email about registration
                </ButtonLink>
              )}
              <ButtonLink href="/contact" variant="secondary">
                Contact form
              </ButtonLink>
            </div>
          </div>

          <div className="self-start">
            <Notice title="Before you register">
              Programs, schedules and financial contributions can change from season to season. The program pages below show the most recent published details, and each says whether it needs confirming.
            </Notice>
          </div>
        </div>
      </Section>

      <Section tone="deep" labelledBy="which-h">
        <div className="container-x">
          <p className="eyebrow mb-3">Find your place</p>
          <h2 id="which-h" className="display display-lg text-navy">
            Programs you can join
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {joinable.map((p) => (
              <li key={p.id} className="flex flex-col border-t-2 border-gold bg-paper p-7">
                <h3 className="display display-md text-navy">
                  <Link href={`/programs/${p.slug}`} className="hover:underline hover:decoration-gold hover:underline-offset-4">
                    {p.title}
                  </Link>
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={p.status} />
                  <RegistrationBadge status={p.registration_status} live={open} />
                </div>
                <p className="mt-4 text-ink-soft">{p.tagline}</p>
                <dl className="mt-5 space-y-3 text-[0.95rem]">
                  {p.audience && (
                    <div>
                      <dt className="eyebrow">Who</dt>
                      <dd className="text-ink-soft">{p.audience}</dd>
                    </div>
                  )}
                  {p.schedule && (
                    <div>
                      <dt className="eyebrow">When</dt>
                      <dd className="text-ink-soft">{p.schedule}</dd>
                    </div>
                  )}
                </dl>
                <Link href={`/programs/${p.slug}`} className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold uppercase tracking-[0.12em] text-navy hover:underline">
                  Full details <Icon name="arrow" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="navy" labelledBy="volunteer-h">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow mb-3">Volunteer &amp; lead</p>
            <h2 id="volunteer-h" className="display display-lg text-white">
              More than a rehearsal
            </h2>
            <p className="mt-5 text-lg text-periwinkle-soft">
              Many NWCC students teach new learners, organize concerts with community partners and take on team roles. Adults are welcome to volunteer too.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/leadership#teams" variant="gold" arrow>
                See the teams
              </ButtonLink>
              <ButtonLink href="/service" variant="outline-light">
                Volunteer recognition
              </ButtonLink>
            </div>
          </div>
          <ul className="grid gap-px bg-white/15 sm:grid-cols-2">
            {recruitingTeams.slice(0, 6).map((t) => (
              <li key={t.id} className="bg-navy-deep p-5">
                <p className="font-display text-xl font-semibold text-white">{t.name}</p>
                <p className="mt-1 text-sm text-periwinkle-soft">{t.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
