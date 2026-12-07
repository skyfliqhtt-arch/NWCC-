import { AlumniExplorer } from "@/components/alumni/AlumniExplorer";
import { AlumniChangeForm, AlumniSubmitForm } from "@/components/forms/Forms";
import { Icon } from "@/components/ui/Icon";
import { Notice, PageHero, Section } from "@/components/ui/Layout";
import { getAlumni } from "@/lib/data";
import { isSupabaseConfigured, mapStyleUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Alumni Network",
  description: "Where NWCC musicians study and work. An opt-in, privacy-first map and directory of Northwest Collaborative Center alumni.",
  path: "/alumni",
});

export default async function AlumniPage() {
  const alumni = await getAlumni();

  return (
    <>
      <PageHero
        eyebrow="Alumni network"
        title="Where NWCC musicians go next"
        intro="A living map of the colleges and communities our former members have joined. Every profile is opt-in, reviewed by NWCC before it appears, and shows a campus, never a home address."
      />

      <Section tone="paper" labelledBy="explore-h" className="!py-12 md:!py-16">
        <div className="container-x">
          <h2 id="explore-h" className="display display-lg text-navy">
            Explore the network
          </h2>
          <div className="mt-8">
            {alumni.length > 0 ? (
              <AlumniExplorer alumni={alumni} mapStyleUrl={mapStyleUrl} />
            ) : (
              <div className="grid items-center gap-8 border border-ivory-edge bg-ivory p-8 md:grid-cols-[auto_1fr] md:p-12">
                <Icon name="globe" size={56} className="text-gold" />
                <div>
                  <p className="display display-md text-navy">The map is waiting for its first pin.</p>
                  <p className="mt-3 max-w-2xl text-lg text-ink-soft">
                    No alumni profiles have been published yet. If you played or sang with NWCC and you are 18 or older, you can add your own below, and it will appear once an NWCC administrator has reviewed it.
                  </p>
                  {!isSupabaseConfigured && (
                    <p className="mt-4 max-w-2xl border-l-4 border-navy bg-paper p-4 text-sm text-ink-soft">
                      Development preview: no database is connected, so submissions are checked but not saved. See the setup guide to connect Supabase.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section id="share" tone="deep" labelledBy="share-h">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-3">Share your story</p>
            <h2 id="share-h" className="display display-lg text-navy">
              Add yourself to the map
            </h2>
            <div className="mt-6 space-y-4 text-ink-soft">
              <p>Tell us where you went after NWCC. Nothing is published until you tick the consent boxes and an NWCC administrator approves your profile.</p>
              <ul className="space-y-3">
                {[
                  "You must be 18 or older. No one under 18 appears on the map.",
                  "Only your campus location and metropolitan area are shown, never an address.",
                  "Your email stays private and is used only to reach you about your profile.",
                  "You can ask us to edit or remove your profile at any time.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icon name="check" size={20} className="mt-0.5 shrink-0 text-gold-ink" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="bg-paper p-6 md:p-8">
            <AlumniSubmitForm />
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="change-h" className="!py-12 md:!py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <h2 id="change-h" className="display display-md text-navy">
              Already listed? Edit or remove your profile
            </h2>
            <p className="mt-4 text-ink-soft">Send a request and an administrator will update or remove your profile.</p>
            <div className="mt-6">
              <Notice title="Privacy">We never publish your email address, and we never show where you live.</Notice>
            </div>
          </div>
          <AlumniChangeForm />
        </div>
      </Section>
    </>
  );
}
