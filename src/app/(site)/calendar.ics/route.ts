import { getUpcomingEvents } from "@/lib/data";
import { buildIcs, icsResponse } from "@/lib/utils/ics";

export const revalidate = 300;

/** Subscribe-able / downloadable feed of every upcoming NWCC event. */
export async function GET() {
  const events = await getUpcomingEvents();
  return icsResponse(buildIcs(events, "NWCC upcoming events"), "nwcc-events.ics");
}
