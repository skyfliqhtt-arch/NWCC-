import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordForm } from "@/components/admin/RecordForm";
import { deleteRecordAction, saveRecordAction } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { adminGet } from "@/lib/admin/data";
import { toFormValues } from "@/lib/admin/format";
import { RESOURCE_MAP } from "@/lib/admin/resources";

type Props = { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: Props) {
  const r = RESOURCE_MAP[(await params).resource];
  return { title: r ? `Edit ${r.singular}` : "Edit" };
}

export default async function EditRecord({ params, searchParams }: Props) {
  const { resource: key, id } = await params;
  const { created } = await searchParams;
  const resource = RESOURCE_MAP[key];
  if (!resource) notFound();
  const staff = await requireStaff(resource.roles);

  const isNew = id === "new";
  if (isNew && staff.mode === "preview") notFound();
  const row = isNew ? null : await adminGet(resource, id);
  if (!isNew && !row) notFound();

  const values = toFormValues(resource, row);
  const save = saveRecordAction.bind(null, resource.key, isNew ? null : id);
  const title = isNew ? `New ${resource.singular}` : String(row?.[resource.titleField] ?? "Edit");
  const publicHref = !isNew && resource.publicPath && row?.slug ? resource.publicPath.replace("{slug}", String(row.slug)) : null;

  return (
    <div className="max-w-4xl">
      <p className="mb-4 text-sm">
        <Link href={`/admin/content/${resource.key}`} className="link">
          ← {resource.label}
        </Link>
      </p>
      <h1 className="display display-xl text-navy">{title}</h1>
      {publicHref && (
        <p className="mt-2 text-sm">
          <Link href={publicHref} className="link" target="_blank" rel="noopener noreferrer">
            View on the public site<span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </p>
      )}
      {row?.needs_review === true && (
        <p className="mt-6 border-l-4 border-burgundy bg-paper p-4 text-sm text-ink-soft">
          <strong className="text-burgundy">Needs confirming.</strong> {String(row.review_note ?? "")} Untick “Needs confirmation” below once it has been checked.
        </p>
      )}
      {staff.mode === "preview" && (
        <p className="mt-6 border-l-4 border-navy bg-paper p-4 text-sm text-ink-soft">Development preview: the form shows the migrated content, but saving is disabled until Supabase is connected.</p>
      )}

      <div className="mt-8">
        <RecordForm fields={resource.fields} values={values} action={save} submitLabel={isNew ? `Create ${resource.singular}` : "Save changes"} initialMessage={created ? `Created. You can keep editing this ${resource.singular}.` : undefined} />
      </div>

      {!isNew && staff.mode === "live" && (
        <details className="mt-12 border border-ivory-edge bg-paper p-5">
          <summary className="cursor-pointer font-semibold text-burgundy">Delete this {resource.singular}…</summary>
          <p className="mt-3 text-sm text-ink-soft">
            Deleting is permanent and cannot be undone. If you only want to hide it, untick “Published” and save instead. Old announcements should be set to “Archived”, not deleted.
          </p>
          <form action={deleteRecordAction.bind(null, resource.key, id)} className="mt-4">
            <button type="submit" className="btn border border-burgundy bg-burgundy text-white hover:bg-[#561824]">
              Yes, permanently delete
            </button>
          </form>
        </details>
      )}
    </div>
  );
}
