import { findEvent } from "@/lib/data";
import { buildIcs, icsEligible, icsResponse } from "@/lib/utils/ics";

export const revalidate = 300;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (!event || icsEligible([event]).length === 0) return new Response("Not found", { status: 404 });
  return icsResponse(buildIcs([event], event.title), `${event.slug}.ics`);
}
