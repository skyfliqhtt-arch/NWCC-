import { ContactForm, MailingListForm, PerformForm } from "@/components/forms/Forms";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section, SubNav } from "@/components/ui/Layout";
import { getSettings, str } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact & Invite NWCC to Perform",
  description: "Contact Northwest Collaborative Center, invite NWCC to perform at your community, or join the mailing list.",
  path: "/contact",
});

export default async function ContactPage() {
  const s = await getSettings();
  const email = str(s, "contact.email");
  const email2 = str(s, "contact.secondary_email");
  const email2Label = str(s, "contact.secondary_email_label");
  const phone = str(s, "contact.phone");
  const venue = str(s, "venue.rehearsal.name");
  const venueAddress = str(s, "venue.rehearsal.address");
  const office = str(s, "office.address");
  const area = str(s, "contact.service_area");
  const consent = str(s, "mailing.consent_text") ?? "I agree to receive occasional email updates from NWCC.";

  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Contact NWCC"
        intro="Questions about programs, registration or donations? Want young musicians to perform for your community? We would be glad to hear from you."
      />
      <SubNav current="/contact" />

      <Section tone="paper" labelledBy="contact-h" className="!py-14 md:!py-20">
        <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 id="contact-h" className="display display-lg text-navy">
              Reach us
            </h2>
            <ul className="mt-8 space-y-6">
              {email && (
                <li className="flex gap-4">
                  <Icon name="mail" size={22} className="mt-1 shrink-0 text-gold-ink" />
                  <div>
                    <p className="eyebrow">Email</p>
                    <a href={`mailto:${email}`} className="link text-lg">
                      {email}
                    </a>
                  </div>
                </li>
              )}
              {email2 && (
                <li className="flex gap-4">
                  <Icon name="mail" size={22} className="mt-1 shrink-0 text-gold-ink" />
                  <div>
                    <p className="eyebrow">{email2Label ?? "Additional contact"}</p>
                    <a href={`mailto:${email2}`} className="link text-lg">
                      {email2}
                    </a>
                  </div>
                </li>
              )}
              {phone && (
                <li className="flex gap-4">
                  <Icon name="phone" size={22} className="mt-1 shrink-0 text-gold-ink" />
                  <div>
                    <p className="eyebrow">Phone</p>
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="link text-lg">
                      {phone}
                    </a>
                  </div>
                </li>
              )}
              {venue && (
                <li className="flex gap-4">
                  <Icon name="pin" size={22} className="mt-1 shrink-0 text-gold-ink" />
                  <div>
                    <p className="eyebrow">Rehearsals</p>
                    <p className="text-ink">{venue}</p>
                    {venueAddress && <p className="text-ink-soft">{venueAddress}</p>}
                  </div>
                </li>
              )}
              {office && (
                <li className="flex gap-4">
                  <Icon name="map" size={22} className="mt-1 shrink-0 text-gold-ink" />
                  <div>
                    <p className="eyebrow">Administrative office</p>
                    <p className="text-ink-soft">{office}</p>
                  </div>
                </li>
              )}
            </ul>
            {area && <p className="mt-8 border-t border-ivory-edge pt-6 text-ink-soft">{area}</p>}

            <div className="mt-10 border-t-2 border-gold bg-ivory p-6">
              <h3 className="display display-sm text-navy">Stay in the loop</h3>
              <p className="mt-2 text-sm text-ink-soft">Occasional news about concerts, registration and community events.</p>
              <div className="mt-4">
                <MailingListForm consentText={consent} />
              </div>
            </div>
          </div>

          <div>
            <h2 className="display display-lg text-navy">Send a message</h2>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </Section>

      <Section id="perform" tone="deep" labelledBy="perform-h">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-3">Community concerts</p>
            <h2 id="perform-h" className="display display-lg text-navy">
              Invite NWCC to perform
            </h2>
            <p className="mt-5 text-lg text-ink-soft">
              NWCC musicians perform for senior-living communities, churches, schools and nonprofits, especially for people with limited access to live music. Tell us about your event and we will follow up.
            </p>
            {area && <p className="mt-4 text-ink-soft">{area}</p>}
          </div>
          <div className="bg-paper p-6 md:p-8">
            <PerformForm />
          </div>
        </div>
      </Section>
    </>
  );
}
