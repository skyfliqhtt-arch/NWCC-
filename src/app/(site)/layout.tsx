import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSettings, str } from "@/lib/data";
import { jsonLd } from "@/lib/utils";
import { siteUrl } from "@/lib/env";
import { DEFAULT_DESCRIPTION } from "@/lib/seo";

// Public pages refresh from the database at most every 5 minutes. Admin saves also revalidate immediately.
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const sameAs = ["social.youtube", "social.instagram", "social.facebook"].map((k) => str(s, k)).filter(Boolean);
  const org = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: str(s, "org.name"),
    alternateName: str(s, "org.short_name"),
    url: siteUrl,
    description: DEFAULT_DESCRIPTION,
    slogan: str(s, "org.tagline"),
    email: str(s, "contact.email"),
    telephone: str(s, "contact.phone"),
    taxID: str(s, "org.ein") ?? undefined,
    nonprofitStatus: "Nonprofit501c3",
    address: { "@type": "PostalAddress", addressLocality: "Kirkland", addressRegion: "WA", addressCountry: "US" },
    areaServed: ["Kirkland", "Bellevue", "Seattle"],
    sameAs: sameAs.length ? sameAs : undefined,
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] bg-navy-deep px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(org) }} />
    </>
  );
}
