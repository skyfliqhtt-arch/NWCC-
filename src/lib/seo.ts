import type { Metadata } from "next";

export const SITE_NAME = "Northwest Collaborative Center";
export const DEFAULT_DESCRIPTION =
  "NWCC is an all-volunteer 501(c)(3) nonprofit in Kirkland, Washington that brings music and education to all — chamber music, choir, accessible string education and community concerts led by young musicians.";
export const DEFAULT_OG_IMAGE = "https://static.wixstatic.com/media/d6d5ff_00661df3e89046f19d939a8b5364bb91~mv2.jpg";

/** Per-page metadata with canonical URL and Open Graph / Twitter tags. `path` is the site-relative URL. */
export function pageMetadata(opts: { title: string; description?: string; path: string; image?: string | null; type?: "website" | "article" }): Metadata {
  const description = opts.description ?? DEFAULT_DESCRIPTION;
  const image = opts.image ?? DEFAULT_OG_IMAGE;
  return {
    title: opts.title,
    description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: opts.title,
      description,
      url: opts.path,
      siteName: SITE_NAME,
      type: opts.type ?? "website",
      locale: "en_US",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: opts.title, description, images: [image] },
  };
}

export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}
