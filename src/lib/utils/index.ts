/** Join class names, skipping falsy values. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Normalizes a slug so legacy Wix URLs match: '%E2%80%93' → '–' → '-', '!!!!' dropped, case/punctuation ignored.
 * 'NWCC-June-Updates!' and 'nwcc-june-updates' both become 'nwcc-june-updates'.
 */
export function normalizeSlug(input: string): string {
  let s = input;
  try {
    s = decodeURIComponent(input);
  } catch {
    /* keep raw */
  }
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function matchesSlug(record: { slug: string; legacy_slugs?: string[] }, requested: string): boolean {
  const want = normalizeSlug(requested);
  if (normalizeSlug(record.slug) === want) return true;
  return (record.legacy_slugs ?? []).some((s) => normalizeSlug(s) === want);
}

/** Only allow http(s), mailto, tel and site-relative links. */
export function safeHref(url: string): string | null {
  const u = url.trim();
  if (u.startsWith("/") && !u.startsWith("//")) return u;
  if (u.startsWith("#")) return u;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
  return null;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** YouTube video id from watch / youtu.be / embed URLs, or null. */
export function youTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null;
    if (u.hostname.endsWith("youtube.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(embed|shorts)\/([\w-]{6,})/);
      if (m) return m[2];
    }
  } catch {
    /* not a URL */
  }
  return null;
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Escape '<' so JSON can be embedded safely in a <script type="application/ld+json"> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
