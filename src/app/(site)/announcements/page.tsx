import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHero, Section } from "@/components/ui/Layout";
import { Photo } from "@/components/ui/Photo";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Tag } from "@/components/ui/Badges";
import { getAnnouncements } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { formatPlainDate } from "@/lib/utils/dates";
import { ANNOUNCEMENT_CATEGORIES, ANNOUNCEMENT_CATEGORY_LABELS, type AnnouncementCategory } from "@/types";

export const metadata = pageMetadata({
  title: "Announcements & Newsletter",
  description: "News, registration notices, concert recaps and newsletters from Northwest Collaborative Center.",
  path: "/announcements",
});

const PAGE_SIZE = 8;

type SP = Promise<{ q?: string; category?: string; view?: string; page?: string }>;

export default async function AnnouncementsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const category = ANNOUNCEMENT_CATEGORIES.includes(sp.category as AnnouncementCategory) ? (sp.category as AnnouncementCategory) : "";
  const view = sp.view === "archive" ? "archive" : "current";

  const all = await getAnnouncements();
  const inView = all.filter((a) => (view === "archive" ? a.status === "archived" : a.status === "published"));
  const needle = q.toLowerCase();
  const filtered = inView.filter(
    (a) =>
      (!category || a.category === category) &&
      (!needle || `${a.title} ${a.summary} ${a.body}`.toLowerCase().includes(needle)),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, parseInt(sp.page ?? "1", 10) || 1), totalPages);
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const counts = { current: all.filter((a) => a.status === "published").length, archive: all.filter((a) => a.status === "archived").length };
  const filtersActive = Boolean(q || category);

  return (
    <>
      <PageHero
        eyebrow="News & newsletter"
        title="Announcements"
        intro="Registration notices, concert recaps and updates from across NWCC. Older posts stay available in the archive, clearly marked, so nothing is lost and nothing out of date looks current."
      />

      <Section tone="paper" className="!py-12 md:!py-16">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ivory-edge pb-6">
            <nav aria-label="Announcement collections">
              <ul className="flex gap-6 text-sm font-semibold">
                {(
                  [
                    ["current", "Current", counts.current],
                    ["archive", "Archive", counts.archive],
                  ] as const
                ).map(([key, label, n]) => (
                  <li key={key}>
                    <Link
                      href={buildHref("/announcements", { view: key === "archive" ? "archive" : undefined, q, category })}
                      aria-current={view === key ? "page" : undefined}
                      className={cn("inline-block border-b-2 pb-1", view === key ? "border-gold text-navy" : "border-transparent text-ink-soft hover:text-navy")}
                    >
                      {label} <span className="font-normal text-ink-soft">({n})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <form method="get" action="/announcements" role="search" aria-label="Search announcements" className="flex flex-wrap items-end gap-3">
              {view === "archive" && <input type="hidden" name="view" value="archive" />}
              <div>
                <label htmlFor="ann-q" className="field-label">
                  Search
                </label>
                <input id="ann-q" name="q" type="search" defaultValue={q} className="input !w-56" />
              </div>
              <div>
                <label htmlFor="ann-cat" className="field-label">
                  Category
                </label>
                <select id="ann-cat" name="category" defaultValue={category} className="input !w-56">
                  <option value="">All categories</option>
                  {ANNOUNCEMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {ANNOUNCEMENT_CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Icon name="search" size={16} /> Apply
              </button>
              {filtersActive && (
                <Link href={buildHref("/announcements", { view: view === "archive" ? "archive" : undefined })} className="link pb-2 text-sm">
                  Clear filters
                </Link>
              )}
            </form>
          </div>

          <p className="mt-6 text-sm text-ink-soft" role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "announcement" : "announcements"}
            {filtersActive ? " match your filters" : view === "archive" ? " in the archive" : ""}.
          </p>

          {view === "archive" && (
            <p className="mt-3 max-w-3xl border-l-4 border-navy bg-ivory p-4 text-[0.97rem] text-ink-soft">
              Archived posts are kept for the record. Dates, schedules and registration details in them may be out of date. For current information see the{" "}
              <Link href="/calendar" className="link">
                calendar
              </Link>{" "}
              and{" "}
              <Link href="/join" className="link">
                Join page
              </Link>
              .
            </p>
          )}

          {items.length === 0 ? (
            <div className="mt-10 border border-dashed border-ivory-edge p-10 text-center">
              <p className="display display-sm text-navy">{filtersActive ? "Nothing matches those filters." : "No announcements here yet."}</p>
              <div className="mt-5">
                {filtersActive ? (
                  <ButtonLink href={buildHref("/announcements", { view: view === "archive" ? "archive" : undefined })} variant="secondary">
                    Clear filters
                  </ButtonLink>
                ) : (
                  view === "current" && (
                    <ButtonLink href={buildHref("/announcements", { view: "archive" })} variant="secondary">
                      Browse the archive
                    </ButtonLink>
                  )
                )}
              </div>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-ivory-edge">
              {items.map((a) => (
                <li key={a.id} className="group relative grid gap-6 py-8 md:grid-cols-[1fr_16rem] md:gap-10">
                  <div>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
                      <time dateTime={a.published_on}>{formatPlainDate(a.published_on)}</time>
                      <Tag>{ANNOUNCEMENT_CATEGORY_LABELS[a.category]}</Tag>
                      {a.is_newsletter && <Tag>Newsletter</Tag>}
                      {a.status === "archived" && <Tag>Archived</Tag>}
                    </p>
                    <h2 className="display display-md mt-3 text-navy">
                      <Link href={`/announcements/${a.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-none group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
                        {a.title}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-2xl text-ink-soft">{a.summary}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-navy">
                      Read more <span className="sr-only">about {a.title}</span> <Icon name="arrow" size={16} />
                    </span>
                  </div>
                  {a.image_url && (
                    <div className="relative hidden aspect-[4/3] md:block">
                      <Photo src={a.image_url} alt={a.image_alt} sizes="16rem" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <Pagination path="/announcements" params={{ view: view === "archive" ? "archive" : undefined, q, category }} page={page} totalPages={totalPages} label="Announcements pagination" />
        </div>
      </Section>
    </>
  );
}
