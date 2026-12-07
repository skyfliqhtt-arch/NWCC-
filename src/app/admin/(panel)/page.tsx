import Link from "next/link";
import { dashboard } from "@/lib/admin/data";
import { requireStaff, ROLE_LABELS } from "@/lib/admin/auth";
import { Icon } from "@/components/ui/Icon";
import { RESOURCES } from "@/lib/admin/resources";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const staff = await requireStaff();
  const { denied } = await searchParams;
  const data = await dashboard();
  const allowedKeys = new Set(RESOURCES.filter((r) => r.roles.includes(staff.role)).map((r) => r.key));
  const isAdmin = staff.role === "admin";

  // Editors only see flagged items in sections they can edit; admins see everything.
  const flagged = data.flagged.filter((f) => {
    if (isAdmin) return true;
    if (f.kind === "setting") return false;
    const key = f.href.split("/")[3];
    return allowedKeys.has(key);
  });
  const groups = [...new Set(flagged.map((f) => f.group))];

  return (
    <div className="max-w-5xl">
      <p className="eyebrow mb-2">{ROLE_LABELS[staff.role]}</p>
      <h1 className="display display-xl text-navy">Dashboard</h1>

      {denied && (
        <p role="alert" className="mt-6 border-l-4 border-burgundy bg-paper p-4 text-ink-soft">
          Your role does not include access to that section.
        </p>
      )}

      {isAdmin && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          <li className="border-t-2 border-gold bg-paper p-6">
            <p className="display text-5xl text-navy">{data.pendingAlumni}</p>
            <p className="mt-2 font-semibold text-navy">Alumni profiles waiting for review</p>
            <Link href="/admin/alumni" className="link mt-2 inline-block text-sm">
              Review profiles
            </Link>
          </li>
          <li className="border-t-2 border-gold bg-paper p-6">
            <p className="display text-5xl text-navy">{data.newInquiries}</p>
            <p className="mt-2 font-semibold text-navy">New messages and performance requests</p>
            <Link href="/admin/inbox" className="link mt-2 inline-block text-sm">
              Open the inbox
            </Link>
          </li>
        </ul>
      )}

      <section aria-labelledby="confirm-h" className="mt-14">
        <h2 id="confirm-h" className="display display-lg text-navy">
          To confirm
        </h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          These items were migrated or drafted but still need a board member to confirm them. Nothing here is guessed on the public site: unconfirmed details are hidden or labelled until they are checked.
        </p>
        {flagged.length === 0 ? (
          <p className="mt-6 flex items-center gap-3 border-l-4 border-forest bg-paper p-4 text-forest">
            <Icon name="check" size={20} /> Nothing is waiting for confirmation.
          </p>
        ) : (
          <div className="mt-8 space-y-10">
            {groups.map((g) => (
              <div key={g}>
                <h3 className="eyebrow">{g}</h3>
                <ul className="mt-3 divide-y divide-ivory-edge border-y border-ivory-edge bg-paper">
                  {flagged
                    .filter((f) => f.group === g)
                    .map((f) => (
                      <li key={`${f.href}-${f.label}`} className="p-4">
                        <Link href={f.href} className="font-semibold text-navy underline underline-offset-2">
                          {f.label}
                        </Link>
                        <p className="mt-1 text-sm text-ink-soft">{f.note}</p>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="content-h" className="mt-14">
        <h2 id="content-h" className="display display-md text-navy">
          Content
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.counts
            .filter((c) => allowedKeys.has(c.href.split("/")[3]))
            .map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="flex items-baseline justify-between border border-ivory-edge bg-paper px-4 py-3 hover:border-navy">
                  <span className="font-semibold text-navy">{c.label}</span>
                  <span className="text-ink-soft">{c.count}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
