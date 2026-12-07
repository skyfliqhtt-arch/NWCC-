/* eslint-disable @next/next/no-img-element */
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice, PageHero, Section } from "@/components/ui/Layout";
import { flag, getSettings, str } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Donate",
  description: "Support Northwest Collaborative Center's accessible music education and community concerts. NWCC is an all-volunteer 501(c)(3) nonprofit.",
  path: "/donate",
});

export default async function DonatePage() {
  const s = await getSettings();
  const qr = str(s, "donation.zelle_qr_url");
  const qrVerified = flag(s, "donation.zelle_qr_verified");
  const recipient = str(s, "donation.zelle_recipient");
  const payee = str(s, "donation.check_payee");
  const otherUrl = str(s, "donation.other_url");
  const receipts = str(s, "donation.receipts_note");
  const status = str(s, "org.status_line");
  const ein = str(s, "org.ein");
  const email = str(s, "contact.email");
  const showQr = Boolean(qr && qrVerified);
  const hasZelleDetails = showQr || Boolean(recipient);

  return (
    <>
      <PageHero
        eyebrow="Support NWCC"
        title="Help us bring music and education to all"
        intro="NWCC is all-volunteer and funded by public donations. Your gift supports accessible music education, instruction and the concerts we bring to our community."
      />

      <Section tone="paper" labelledBy="give-h" className="!py-14 md:!py-20">
        <div className="container-x">
          <h2 id="give-h" className="display display-lg text-navy">
            Ways to give
          </h2>
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <section aria-labelledby="zelle-h" className="border-t-2 border-gold bg-ivory p-7">
              <p className="eyebrow">Zelle</p>
              <h3 id="zelle-h" className="display display-md mt-1 text-navy">
                Give with Zelle
              </h3>
              {showQr && qr && (
                <figure className="mt-6">
                  <img src={qr} alt="Zelle QR code for donations to Northwest Collaborative Center" width={240} height={240} className="h-60 w-60 border border-ivory-edge bg-white p-2" />
                  <figcaption className="mt-2 text-sm text-ink-soft">Scan with your banking app.</figcaption>
                </figure>
              )}
              {recipient && (
                <p className="mt-6 text-ink-soft">
                  Prefer to type it in? Send to <strong className="text-navy">{recipient}</strong> in your banking app&rsquo;s Zelle screen.
                </p>
              )}
              {!hasZelleDetails && (
                <div className="mt-6">
                  <Notice title="Zelle details are being re-confirmed" tone="caution">
                    NWCC moved to a new bank account in 2025, so we are only publishing payment details once our treasurer has checked them.
                    {email ? (
                      <>
                        {" "}
                        Please email{" "}
                        <a href={`mailto:${email}`} className="link">
                          {email}
                        </a>{" "}
                        and we will send the current details.
                      </>
                    ) : (
                      " Please contact us for the current details."
                    )}
                  </Notice>
                </div>
              )}
            </section>

            <section aria-labelledby="check-h" className="border-t-2 border-gold bg-ivory p-7">
              <p className="eyebrow">By check</p>
              <h3 id="check-h" className="display display-md mt-1 text-navy">
                Give by check
              </h3>
              {payee ? (
                <p className="mt-6 text-ink-soft">
                  Make checks payable to <strong className="text-navy">{payee}</strong>. Contact us for the best way to deliver it.
                </p>
              ) : (
                <p className="mt-6 text-ink-soft">Contact us for check instructions.</p>
              )}
              {otherUrl && (
                <div className="mt-6">
                  <ButtonLink href={otherUrl} arrow>
                    Give online
                  </ButtonLink>
                </div>
              )}
            </section>
          </div>
        </div>
      </Section>

      <Section tone="deep" labelledBy="receipts-h" className="!py-14">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="receipts-h" className="display display-md text-navy">
              Receipts &amp; tax information
            </h2>
            {receipts && <p className="mt-4 text-ink-soft">{receipts}</p>}
          </div>
          <div className="space-y-4 text-ink-soft">
            <p className="flex gap-3">
              <Icon name="info" size={20} className="mt-1 shrink-0 text-gold-ink" />
              <span>
                {status}
                {ein && (
                  <>
                    {" "}
                    EIN: <strong className="text-navy">{ein}</strong>.
                  </>
                )}
              </span>
            </p>
            {email && (
              <p className="flex gap-3">
                <Icon name="mail" size={20} className="mt-1 shrink-0 text-gold-ink" />
                <span>
                  Questions about giving?{" "}
                  <a href={`mailto:${email}`} className="link">
                    {email}
                  </a>
                </span>
              </p>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
