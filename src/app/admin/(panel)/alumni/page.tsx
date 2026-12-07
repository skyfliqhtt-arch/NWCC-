import { AlumniReview } from "@/components/admin/AlumniReview";
import { alumniDecisionAction } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { adminAlumni } from "@/lib/admin/data";
import { lookupUniversity } from "@/lib/geo/universities";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate } from "@/lib/utils/dates";
import type { AlumniSubmission } from "@/types";

export const metadata = { title: "Alumni approvals" };

const ORDER: AlumniSubmission["status"][] = ["pending", "approved", "rejected", "removed"];
const TITLES: Record<AlumniSubmission["status"], string> = { pending: "Waiting for review", approved: "Published", rejected: "Rejected", removed: "Removed" };

export default async function AlumniAdmin() {
  await requireStaff(["admin"]);
  const all = await adminAlumni();

  return (
    <div className="max-w-5xl">
      <h1 className="display display-xl text-navy">Alumni approvals</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Profiles stay private until you approve them. Check that the person is an adult, that nothing in the text is private, and that the campus location looks right. Only the campus point and metro area are ever shown publicly.
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-6 border-l-4 border-navy bg-paper p-4 text-sm text-ink-soft">Development preview: no database is connected, so no submissions exist yet.</p>
      )}

      {isSupabaseConfigured && all.length === 0 && <p className="mt-8 border border-dashed border-ivory-edge p-8 text-center text-ink-soft">No alumni have submitted a profile yet.</p>}

      {ORDER.map((status) => {
        const list = all.filter((a) => a.status === status);
        if (list.length === 0) return null;
        return (
          <section key={status} aria-labelledby={`h-${status}`} className="mt-12">
            <h2 id={`h-${status}`} className="display display-md text-navy">
              {TITLES[status]} <span className="text-ink-soft">({list.length})</span>
            </h2>
            <ul className="mt-5 space-y-6">
              {list.map((a) => {
                const known = lookupUniversity(a.university);
                return (
                  <li key={a.id} className="border-t-2 border-gold bg-paper p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="display display-sm text-navy">{a.display_name}</p>
                        <p className="text-sm text-ink-soft">
                          Submitted {formatDate(a.submitted_at, "medium")} · Private email: <a className="link" href={`mailto:${a.contact_email}`}>{a.contact_email}</a>
                        </p>
                      </div>
                      {a.removal_requested && <span className="badge text-burgundy">Removal requested</span>}
                    </div>
                    <details className="mt-3 text-sm text-ink-soft">
                      <summary className="cursor-pointer font-semibold text-navy">Consent on record</summary>
                      <p className="mt-2">“{a.consent_text}”</p>
                      <p className="mt-1">Recorded {formatDate(a.consent_recorded_at, "medium")}. Adult status confirmed by the submitter.</p>
                    </details>
                    <AlumniReview alumnus={a} action={alumniDecisionAction.bind(null, a.id)} suggested={known ? { lat: known.lat, lng: known.lng } : null} />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
