import { GalleryGrid, type GalleryPhoto } from "@/components/gallery/GalleryGrid";
import { PageHero, Section } from "@/components/ui/Layout";
import { getGallery, getSettings, str } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { formatPlainDate } from "@/lib/utils/dates";
import { GALLERY_COLLECTION_LABELS, GALLERY_COLLECTIONS } from "@/types";

export const metadata = pageMetadata({
  title: "Photo Gallery",
  description: "Photographs of Northwest Collaborative Center chamber, choir, education, outreach and student leadership.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([getGallery(), getSettings()]);
  const email = str(settings, "contact.email");

  const photos: GalleryPhoto[] = items.map((g) => ({
    id: g.id,
    title: g.title,
    caption: g.caption,
    alt: g.alt_text,
    src: g.image_url,
    collection: g.collection,
    collectionLabel: GALLERY_COLLECTION_LABELS[g.collection],
    dateLabel: g.taken_on ? formatPlainDate(g.taken_on) : null,
    eventHref: g.event_slug ? `/performances/${g.event_slug}` : null,
  }));
  const used = new Set(items.map((g) => g.collection));
  const collections = GALLERY_COLLECTIONS.filter((c) => used.has(c)).map((c) => ({ value: c, label: GALLERY_COLLECTION_LABELS[c] }));

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Music in the making"
        intro="Moments from rehearsals, concerts and community events. Every photo has a text description for people using screen readers."
      />
      <Section tone="paper" className="!py-12 md:!py-16">
        <div className="container-x">
          {photos.length === 0 ? (
            <p className="border border-dashed border-ivory-edge p-10 text-center text-ink-soft">Photos will appear here once they have been approved for publication.</p>
          ) : (
            <GalleryGrid photos={photos} collections={collections} />
          )}
          {email && (
            <p className="mt-12 max-w-2xl border-t border-ivory-edge pt-6 text-sm text-ink-soft">
              To ask for a photo to be removed or corrected, email{" "}
              <a href={`mailto:${email}`} className="link">
                {email}
              </a>
              .
            </p>
          )}
        </div>
      </Section>
    </>
  );
}
