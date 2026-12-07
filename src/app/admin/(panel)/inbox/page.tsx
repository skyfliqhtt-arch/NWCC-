import { inquiryStatusAction } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { adminInquiries, adminMailingList } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate } from "@/lib/utils/dates";

export const metadata = { title: "Inbox & mailing list" };

const KIND: Record<string, string> = { perform: "Invite to perform", contact: "Contact message", alumni_change: "Alumni edit/removal request" };

export default async function InboxPage() {
  await requireStaff(["admin"]);
  const [inquiries, subscribers] = await Promise.all([adminInquiries(), adminMailingList()]);
  const active = subscribers.filter((s) => !s.unsubscribed_at);

  return (
    <div className="max-w-5xl">
      <h1 className="display display-xl text-navy">Inbox &amp; mailing list</h1>
      {!isSupabaseConfigured && <p className="mt-6 border-l-4 border-navy bg-paper p-4 text-sm text-ink-soft">Development preview: no database is connected, so forms on the public site are validated but nothing is stored.</p>}

      <section aria-labelledby="msgs-h" className="mt-10">
        <h2 id="msgs-h" className="display display-md text-navy">
          Messages &amp; requests <span className="text-ink-soft">({inquiries.length})</span>
        </h2>
        {inquiries.length === 0 ? (
          <p className="mt-5 border border-dashed border-ivory-edge p-8 text-center text-ink-soft">No messages yet.</p>
        ) : (
          <ul className="mt-5 space-y-5">
            {inquiries.map((q) => {
              const details = Object.entries(q.details ?? {}).filter(([, v]) => v !== null && v !== "");
              return (
                <li key={q.id} className="border-t-2 border-gold bg-paper p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">
                        {KIND[q.kind] ?? q.kind} · {formatDate(q.created_at, "medium")}
                      </p>
                      <p className="display display-sm mt-1 text-navy">
                        {q.name}
                        {q.organization ? `, ${q.organization}` : ""}
                      </p>
                      <p className="text-sm text-ink-soft">
                        <a className="link" href={`mailto:${q.email}`}>
                          {q.email}
                        </a>
                        {q.phone ? ` · ${q.phone}` : ""}
                      </p>
                    </div>
                    <span className="badge text-ink-soft">{q.status}</span>
                  </div>
                  <p className="mt-4 whitespace-pre-line text-ink-soft">{q.message}</p>
                  {details.length > 0 && (
                    <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      {details.map(([k, v]) => (
                        <div key={k}>
                          <dt className="eyebrow">{k.replace(/_/g, " ")}</dt>
                          <dd className="text-ink-soft">{String(v)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="mt-5 flex gap-3">
                    {q.status !== "read" && (
                      <form action={inquiryStatusAction.bind(null, q.id, "read")}>
                        <button type="submit" className="btn btn-secondary btn-sm">
                          Mark as read
                        </button>
                      </form>
                    )}
                    {q.status !== "archived" && (
                      <form action={inquiryStatusAction.bind(null, q.id, "archived")}>
                        <button type="submit" className="btn btn-secondary btn-sm">
                          Archive
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="ml-h" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="ml-h" className="display display-md text-navy">
            Mailing list <span className="text-ink-soft">({active.length} subscribed)</span>
          </h2>
          {isSupabaseConfigured && (
            <a href="/admin/mailing-list.csv" className="btn btn-secondary btn-sm" download>
              Download CSV
            </a>
          )}
        </div>
        {subscribers.length === 0 ? (
          <p className="mt-5 border border-dashed border-ivory-edge p-8 text-center text-ink-soft">No subscribers yet.</p>
        ) : (
          <div className="mt-5 overflow-x-auto border border-ivory-edge bg-paper">
            <table className="w-full min-w-[32rem] text-left text-[0.95rem]">
              <caption className="sr-only">Mailing list subscribers</caption>
              <thead className="border-b border-ivory-edge bg-ivory text-xs uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Subscribed
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-edge">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <th scope="row" className="px-4 py-3 font-normal">
                      {s.email}
                      {s.unsubscribed_at && <span className="badge ml-2 text-ink-soft">Unsubscribed</span>}
                    </th>
                    <td className="px-4 py-3 text-ink-soft">{formatDate(s.subscribed_at, "medium")}</td>
                    <td className="px-4 py-3 text-ink-soft">{s.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
