import Link from "next/link";
import { notFound } from "next/navigation";
import { adminList } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/auth";
import { RESOURCE_MAP } from "@/lib/admin/resources";
import { formatDate } from "@/lib/utils/dates";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ deleted?: string }> };

export async function generateMetadata({ params }: Props) {
  const r = RESOURCE_MAP[(await params).resource];
  return { title: r?.label ?? "Content" };
}

function display(value: unknown, field: string): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (field === "starts_at" && typeof value === "string") return formatDate(value, "medium");
  return String(value).replace(/_/g, " ");
}

export default async function ResourceList({ params, searchParams }: Props) {
  const { resource: key } = await params;
  const { deleted } = await searchParams;
  const resource = RESOURCE_MAP[key];
  if (!resource) notFound();
  const staff = await requireStaff(resource.roles);
  const rows = await adminList(resource);

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display display-xl text-navy">{resource.label}</h1>
          <p className="mt-2 max-w-2xl text-ink-soft">{resource.description}</p>
        </div>
        {staff.mode === "live" && (
          <Link href={`/admin/content/${resource.key}/new`} className="btn btn-primary">
            Add {resource.singular}
          </Link>
        )}
      </div>

      {deleted === "1" && (
        <p role="status" className="mt-6 border-l-4 border-forest bg-paper p-4 text-forest">
          Deleted.
        </p>
      )}
      {deleted === "0" && (
        <p role="alert" className="mt-6 border-l-4 border-burgundy bg-paper p-4 text-burgundy">
          That item could not be deleted.
        </p>
      )}

      <div className="mt-8 overflow-x-auto border border-ivory-edge bg-paper">
        <table className="w-full min-w-[40rem] text-left text-[0.95rem]">
          <caption className="sr-only">{resource.label}</caption>
          <thead className="border-b border-ivory-edge bg-ivory text-xs uppercase tracking-[0.12em] text-ink-soft">
            <tr>
              <th scope="col" className="px-4 py-3">
                Title
              </th>
              {resource.columns.map((c) => (
                <th key={c.field} scope="col" className="px-4 py-3">
                  {c.label}
                </th>
              ))}
              <th scope="col" className="px-4 py-3">
                Flags
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-edge">
            {rows.length === 0 && (
              <tr>
                <td colSpan={resource.columns.length + 2} className="px-4 py-8 text-center text-ink-soft">
                  Nothing here yet.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-ivory/60">
                <th scope="row" className="px-4 py-3 font-semibold">
                  <Link href={`/admin/content/${resource.key}/${row.id}`} className="text-navy underline underline-offset-2">
                    {String(row[resource.titleField] ?? "Untitled")}
                  </Link>
                </th>
                {resource.columns.map((c) => (
                  <td key={c.field} className="px-4 py-3 text-ink-soft">
                    {display(row[c.field], c.field)}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    {row.published === false && <span className="badge text-ink-soft">Hidden</span>}
                    {row.needs_review === true && <span className="badge text-burgundy">Needs confirming</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
