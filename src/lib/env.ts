// Environment access. Nothing here is secret: only public values are read.
// The service-role key is never read by the running site (see .env.example).

// NEXT_PUBLIC_SITE_URL wins (set it to the real domain). On Vercel we fall back to the project's production hostname so
// canonical links, the sitemap and calendar exports never point at localhost.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")).replace(/\/$/, "");

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** True when a Supabase project is configured. When false the site runs in development preview mode. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** The read-only admin preview (seed data, no saving) is only ever available outside production. */
export const isPreviewAdminAllowed = !isSupabaseConfigured && process.env.NODE_ENV !== "production";

export const mapStyleUrl = process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? "";
