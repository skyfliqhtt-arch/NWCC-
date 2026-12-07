import Link from "next/link";
import { MailingListForm } from "@/components/forms/Forms";
import { Icon } from "@/components/ui/Icon";
import { getSettings, str } from "@/lib/data";
import { Logo } from "./Logo";

const explore = [
  { href: "/about", label: "About NWCC" },
  { href: "/programs", label: "Programs" },
  { href: "/calendar", label: "Calendar" },
  { href: "/performances", label: "Performances" },
  { href: "/announcements", label: "News & announcements" },
  { href: "/gallery", label: "Gallery" },
];
const involved = [
  { href: "/join", label: "Join NWCC" },
  { href: "/donate", label: "Donate" },
  { href: "/alumni", label: "Alumni network" },
  { href: "/music-library", label: "Music library" },
  { href: "/contact#perform", label: "Invite NWCC to perform" },
  { href: "/service", label: "Volunteer recognition" },
];

export async function SiteFooter() {
  const s = await getSettings();
  const email = str(s, "contact.email");
  const phone = str(s, "contact.phone");
  const venue = str(s, "venue.rehearsal.name");
  const venueAddress = str(s, "venue.rehearsal.address");
  const ein = str(s, "org.ein");
  const socials = [
    { label: "YouTube", href: str(s, "social.youtube") },
    { label: "Instagram", href: str(s, "social.instagram") },
    { label: "Facebook", href: str(s, "social.facebook") },
  ].filter((x): x is { label: string; href: string } => !!x.href);

  return (
    <footer className="surface-dark bg-navy-deep text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo dark />
          <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-gold-soft">{str(s, "org.tagline")}.</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-periwinkle-soft">
            {str(s, "org.status_line")}
            {ein ? ` EIN ${ein}.` : ""}
          </p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-5 text-sm">
              {socials.map((x) => (
                <li key={x.label}>
                  <a className="link" href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Explore" className="md:col-span-2">
          <h2 className="eyebrow mb-4">Explore</h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            {explore.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/85 transition-colors hover:text-white hover:underline hover:decoration-gold hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Get involved" className="md:col-span-2">
          <h2 className="eyebrow mb-4">Get involved</h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            {involved.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/85 transition-colors hover:text-white hover:underline hover:decoration-gold hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="eyebrow mb-4">Contact</h2>
          <address className="space-y-3 text-[0.95rem] not-italic text-white/85">
            {venue && (
              <p className="flex gap-3">
                <Icon name="pin" size={18} className="mt-1 shrink-0 text-gold-soft" />
                <span>
                  <span className="block font-semibold text-white">Rehearsals: {venue}</span>
                  {venueAddress}
                </span>
              </p>
            )}
            {phone && (
              <p className="flex gap-3">
                <Icon name="phone" size={18} className="mt-1 shrink-0 text-gold-soft" />
                <a className="link" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                  {phone}
                </a>
              </p>
            )}
            {email && (
              <p className="flex gap-3">
                <Icon name="mail" size={18} className="mt-1 shrink-0 text-gold-soft" />
                <a className="link" href={`mailto:${email}`}>
                  {email}
                </a>
              </p>
            )}
          </address>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x grid gap-10 py-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-sm text-white">Stay in tune with NWCC</h2>
            <p className="mt-2 text-sm text-periwinkle-soft">Concert dates, registration news and stories from our students — a few emails a season.</p>
          </div>
          <div className="md:col-span-7">
            <MailingListForm dark consentText={str(s, "mailing.consent_text") ?? "I agree to receive occasional email updates from NWCC."} />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-periwinkle-soft md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {str(s, "org.name")}, a not-for-profit 501(c)(3) organization.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link className="hover:text-white hover:underline" href="/privacy">
                Privacy
              </Link>
            </li>
            <li>
              <Link className="hover:text-white hover:underline" href="/accessibility">
                Accessibility
              </Link>
            </li>
            <li>
              <Link className="hover:text-white hover:underline" href="/contact">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
