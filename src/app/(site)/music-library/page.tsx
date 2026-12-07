import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice, PageHero, Section } from "@/components/ui/Layout";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Tag } from "@/components/ui/Badges";
import { getMusicCollections, getMusicItems } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { formatPlainDate } from "@/lib/utils/dates";
import type { LicenseStatus, MusicItem } from "@/types";

export const metadata = pageMetadata({
  title: "Music Library",
  description: "A curated, searchable guide to free sheet music on IMSLP for string players and chamber groups, with licensing notes on every entry.",
  path: "/music-library",
});

const PAGE_SIZE = 12;

const LICENSE_LABEL: Record<LicenseStatus, string> = {
  public_domain: "Composition: public domain",
  creative_commons: "Creative Commons licensed",
  uncertain: "License uncertain",
  unreviewed: "License not yet reviewed",
};

function reviewLabel(item: MusicItem): string {
  if (item.review_status === "verified") return item.last_reviewed_on ? `Editions reviewed ${formatPlainDate(item.last_reviewed_on)}` : "Editions reviewed";
  if (item.review_status === "needs_attention") return "Needs a licensing check";
  return "Editions not yet reviewed by NWCC";
}

type SP = Promise<{ q?: string; composer?: string; ensemble?: string; period?: string; difficulty?: string; collection?: string; page?: string }>;

export default async function MusicLibraryPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [items, collections] = await Promise.all([getMusicItems(), getMusicCollections()]);

  const composers = [...new Set(items.map((i) => i.composer))].sort((a, b) => a.split(" ").pop()!.localeCompare(b.split(" ").pop()!));
  const ensembles = [...new Set(items.map((i) => i.ensemble_type))].sort();
  const periods = [...new Set(items.map((i) => i.period))].sort();
  const difficulties = (["beginner", "intermediate", "advanced"] as const).filter((d) => items.some((i) => i.difficulty === d));

  const q = (sp.q ?? "").trim().slice(0, 100);
  const composer = composers.includes(sp.composer ?? "") ? (sp.composer as string) : "";
  const ensemble = ensembles.includes(sp.ensemble ?? "") ? (sp.ensemble as string) : "";
  const period = periods.includes(sp.period ?? "") ? (sp.period as string) : "";
  const difficulty = difficulties.find((d) => d === sp.difficulty) ?? "";
  const activeCollection = collections.find((c) => c.slug === sp.collection) ?? null;

  const needle = q.toLowerCase();
  const filtered = items.filter(
    (i) =>
      (!needle || `${i.title} ${i.composer} ${i.instrumentation} ${i.ensemble_type} ${i.description} ${i.keywords.join(" ")}`.toLowerCase().includes(needle)) &&
      (!composer || i.composer === composer) &&
      (!ensemble || i.ensemble_type === ensemble) &&
      (!period || i.period === period) &&
      (!difficulty || i.difficulty === difficulty) &&
      (!activeCollection || activeCollection.item_slugs.includes(i.slug)),
  );
  const filtersActive = Boolean(q || composer || ensemble || period || difficulty || activeCollection);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, parseInt(sp.page ?? "1", 10) || 1), totalPages);
  const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const params = { q, composer, ensemble, period, difficulty, collection: activeCollection?.slug ?? "" };

  return (
    <>
      <PageHero
        eyebrow="Free resources for string players"
        title="Music library"
        intro="A curated doorway to sheet music on IMSLP, the International Music Score Library Project. Every entry links to the original IMSLP page. NWCC does not host, copy or redistribute any scores."
      />

      <Section tone="paper" className="!py-10 md:!py-14">
        <div className="container-x">
          <Notice title="Check the license before you download" tone="caution">
            A composition can be in the public domain while a particular edition, arrangement or scan is not. Each IMSLP file shows its own license, and rules differ by country. The notes here are a starting point, and they are marked &ldquo;not yet reviewed&rdquo; until a NWCC music director has checked the specific editions.
          </Notice>

          {collections.length > 0 && (
            <nav aria-label="Collections" className="mt-10">
              <p className="eyebrow mb-3">Collections</p>
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link href={buildHref("/music-library", { ...params, collection: undefined, page: undefined })} aria-current={!activeCollection ? "true" : undefined} className={cn("inline-flex border px-4 py-2 text-sm font-semibold", !activeCollection ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy")}>
                    All works
                  </Link>
                </li>
                {collections.map((c) => (
                  <li key={c.id}>
                    <Link href={buildHref("/music-library", { ...params, collection: c.slug, page: undefined })} aria-current={activeCollection?.slug === c.slug ? "true" : undefined} className={cn("inline-flex border px-4 py-2 text-sm font-semibold", activeCollection?.slug === c.slug ? "border-navy bg-navy text-white" : "border-ivory-edge bg-paper text-navy hover:border-navy")}>
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {activeCollection && <p className="mt-3 max-w-2xl text-ink-soft">{activeCollection.description}</p>}
            </nav>
          )}

          <form method="get" action="/music-library" role="search" aria-label="Search the music library" className="mt-10 grid gap-4 border border-ivory-edge bg-ivory p-5 sm:grid-cols-2 lg:grid-cols-6">
            {activeCollection && <input type="hidden" name="collection" value={activeCollection.slug} />}
            <div className="sm:col-span-2">
              <label htmlFor="ml-q" className="field-label">
                Search title, composer or instrument
              </label>
              <input id="ml-q" name="q" type="search" defaultValue={q} className="input" />
            </div>
            <div>
              <label htmlFor="ml-comp" className="field-label">
                Composer
              </label>
              <select id="ml-comp" name="composer" defaultValue={composer} className="input">
                <option value="">Any</option>
                {composers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ml-ens" className="field-label">
                Ensemble
              </label>
              <select id="ml-ens" name="ensemble" defaultValue={ensemble} className="input">
                <option value="">Any</option>
                {ensembles.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ml-per" className="field-label">
                Period
              </label>
              <select id="ml-per" name="period" defaultValue={period} className="input">
                <option value="">Any</option>
                {periods.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            {difficulties.length > 0 && (
              <div>
                <label htmlFor="ml-dif" className="field-label">
                  Difficulty
                </label>
                <select id="ml-dif" name="difficulty" defaultValue={difficulty} className="input">
                  <option value="">Any</option>
                  {difficulties.map((d) => (
                    <option key={d} value={d}>
                      {d[0].toUpperCase() + d.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-6">
              <button type="submit" className="btn btn-primary btn-sm">
                <Icon name="search" size={16} /> Search
              </button>
              {filtersActive && (
                <Link href="/music-library" className="link text-sm">
                  Clear all
                </Link>
              )}
            </div>
          </form>

          <p className="mt-6 text-sm text-ink-soft" role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "work" : "works"}
            {filtersActive ? " match your search" : ""}.
          </p>

          {slice.length === 0 ? (
            <div className="mt-6 border border-dashed border-ivory-edge p-10 text-center">
              <p className="display display-sm text-navy">{activeCollection && !filtersActive ? "This collection is empty." : "Nothing matches that search."}</p>
              <div className="mt-4">
                <ButtonLink href="/music-library" variant="secondary">
                  See all works
                </ButtonLink>
              </div>
            </div>
          ) : (
            <ul className="mt-6 grid gap-6 lg:grid-cols-2">
              {slice.map((i) => (
                <li key={i.id} className="flex flex-col border-t-2 border-gold bg-ivory p-6">
                  <p className="eyebrow">
                    {i.composer} · {i.period}
                  </p>
                  <h2 className="display display-md mt-1 text-navy">{i.title}</h2>
                  <p className="mt-2 text-sm text-ink-soft">{i.instrumentation}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Tag>{i.ensemble_type}</Tag>
                    {i.difficulty && <Tag>{i.difficulty[0].toUpperCase() + i.difficulty.slice(1)}</Tag>}
                  </div>
                  <p className="mt-4 text-ink-soft">{i.description}</p>

                  <div className="mt-5 border-t border-ivory-edge pt-4 text-sm">
                    <p className="flex items-start gap-2 font-semibold text-navy">
                      <Icon name={i.review_status === "verified" ? "check" : "info"} size={16} className="mt-0.5 shrink-0" />
                      {LICENSE_LABEL[i.license_status]}
                    </p>
                    <p className="mt-1 pl-6 text-ink-soft">{reviewLabel(i)}</p>
                    <details className="mt-2 pl-6">
                      <summary className="cursor-pointer font-semibold text-navy">Licensing details</summary>
                      <p className="mt-2 text-ink-soft">{i.license_summary}</p>
                      {i.license_territory && <p className="mt-2 text-ink-soft">{i.license_territory}</p>}
                      {i.parts_note && <p className="mt-2 text-ink-soft">{i.parts_note}</p>}
                    </details>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    <ButtonLink href={i.imslp_url} small>
                      View on IMSLP
                    </ButtonLink>
                    {i.full_score_url && (
                      <ButtonLink href={i.full_score_url} variant="secondary" small>
                        Full score
                      </ButtonLink>
                    )}
                    {i.parts_url && (
                      <ButtonLink href={i.parts_url} variant="secondary" small>
                        Parts
                      </ButtonLink>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Pagination path="/music-library" params={params} page={page} totalPages={totalPages} label="Music library pagination" />

          <p className="mt-12 max-w-3xl border-t border-ivory-edge pt-6 text-sm text-ink-soft">
            IMSLP is an independent project with its own terms of use. Links open its pages in a new tab, and NWCC does not control their content. This guide is not legal advice.
          </p>
        </div>
      </Section>
    </>
  );
}
