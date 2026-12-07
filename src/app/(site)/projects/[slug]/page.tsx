import { notFound, permanentRedirect } from "next/navigation";
import { findEvent } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

/**
 * The old Wix site published each past concert under /projects/<name>. Those addresses keep working:
 * they forward to the matching performance page (or to the archive when no match exists).
 */
export default async function LegacyProjectRedirect({ params }: Props) {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (event) permanentRedirect(`/performances/${event.slug}`);
  // Unknown legacy project: send visitors to the archive instead of a dead end — but only for plausible slugs.
  if (/^[\w%.\-–—!]+$/.test(slug)) permanentRedirect("/performances#archive");
  notFound();
}
