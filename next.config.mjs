/** @type {import('next').NextConfig} */

// Legacy Wix routes → new routes. Individual legacy announcement URLs
// (/announcements/<old-slug>) and concert pages (/projects/<old-slug>) are resolved
// inside the app via each record's `legacy_slugs`, so they redirect to the
// canonical archived post / performance page. See docs/MIGRATION-REPORT.md.
const legacyRedirects = [
  { source: "/about-us", destination: "/about" },
  { source: "/key-dates", destination: "/calendar" },
  { source: "/newsletter-nov-2025", destination: "/announcements/nwcc-newsletter-november-2025" },
  { source: "/about-4", destination: "/programs" },
  { source: "/team-3", destination: "/leadership#board" },
  { source: "/teammembers", destination: "/leadership#teams" },
  { source: "/registration", destination: "/join" },
  { source: "/donation", destination: "/donate" },
  { source: "/recent-performances", destination: "/performances" },
  { source: "/projects", destination: "/performances#archive" },
  { source: "/contact-us", destination: "/contact" },
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Photographs still hosted on the legacy Wix site (until media is migrated: npm run migrate:media)
      { protocol: "https", hostname: "static.wixstatic.com", pathname: "/media/**" },
      // Supabase Storage (public "media" bucket)
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      // YouTube thumbnails for recordings
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  async redirects() {
    return legacyRedirects.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
