import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "NWCC Admin", template: "%s · NWCC Admin" },
  robots: { index: false, follow: false },
};

// Admin pages are always rendered on demand: they depend on the signed-in user.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ivory">{children}</div>;
}
