import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Prose } from "@/components/ui/Prose";
import { PageHero, Section, SubNav } from "@/components/ui/Layout";
import { getPage } from "@/lib/data";
import { clip, pageMetadata } from "@/lib/seo";

/** Metadata for a page whose copy lives in the `pages` table. */
export async function markdownPageMetadata(slug: string, path: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) return { title: "Page not found" };
  return pageMetadata({ title: page.title, description: clip(page.summary), path });
}

/** A simple editorial page rendered from the `pages` table (About, Volunteer recognition, Privacy, Accessibility). */
export async function MarkdownPage({
  slug,
  eyebrow,
  subNavCurrent,
}: {
  slug: string;
  eyebrow?: string;
  subNavCurrent?: string;
}) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero eyebrow={eyebrow} title={page.title} intro={page.summary} />
      {subNavCurrent && <SubNav current={subNavCurrent} />}
      <Section tone="paper" className="!py-14 md:!py-20">
        <div className="container-x">
          <Prose className="mx-auto max-w-3xl">{page.body}</Prose>
        </div>
      </Section>
    </>
  );
}
