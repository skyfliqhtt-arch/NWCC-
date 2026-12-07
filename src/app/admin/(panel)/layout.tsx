import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { signOutAction } from "@/lib/admin/actions";
import { requireStaff, ROLE_LABELS } from "@/lib/admin/auth";
import { RESOURCES } from "@/lib/admin/resources";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const resources = RESOURCES.filter((r) => r.roles.includes(staff.role));
  const isAdmin = staff.role === "admin";

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-navy-deep px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to main content
      </a>
      {staff.mode === "preview" && (
        <p role="status" className="bg-gold-soft px-4 py-2 text-center text-sm font-semibold text-ink">
          Development preview: you are viewing the migrated seed content read-only. Nothing can be saved until Supabase is connected.
        </p>
      )}
      <div className="lg:grid lg:grid-cols-[17rem_1fr]">
        <aside className="border-b border-ivory-edge bg-navy-deep text-white lg:min-h-screen lg:border-b-0">
          <div className="flex items-center justify-between gap-4 px-5 py-5 lg:block">
            <Logo dark />
            <p className="mt-0 text-xs text-periwinkle-soft lg:mt-3">
              {staff.name ?? staff.email} · {ROLE_LABELS[staff.role]}
            </p>
          </div>
          <nav aria-label="Admin" className="px-3 pb-5 lg:pb-8">
            <ul className="flex flex-wrap gap-1 text-sm font-semibold lg:block lg:space-y-1">
              <li>
                <Link href="/admin" className="block px-3 py-2 hover:bg-white/10">
                  Dashboard
                </Link>
              </li>
              <li className="hidden px-3 pb-1 pt-4 text-xs uppercase tracking-[0.16em] text-gold-soft lg:block">Content</li>
              {resources.map((r) => (
                <li key={r.key}>
                  <Link href={`/admin/content/${r.key}`} className="block px-3 py-2 hover:bg-white/10">
                    {r.label}
                  </Link>
                </li>
              ))}
              {isAdmin && (
                <>
                  <li className="hidden px-3 pb-1 pt-4 text-xs uppercase tracking-[0.16em] text-gold-soft lg:block">Community</li>
                  <li>
                    <Link href="/admin/alumni" className="block px-3 py-2 hover:bg-white/10">
                      Alumni approvals
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/inbox" className="block px-3 py-2 hover:bg-white/10">
                      Inbox &amp; mailing list
                    </Link>
                  </li>
                  <li className="hidden px-3 pb-1 pt-4 text-xs uppercase tracking-[0.16em] text-gold-soft lg:block">Site</li>
                  <li>
                    <Link href="/admin/settings" className="block px-3 py-2 hover:bg-white/10">
                      Site settings
                    </Link>
                  </li>
                </>
              )}
              <li className="lg:pt-4">
                <Link href="/" className="block px-3 py-2 text-periwinkle-soft hover:bg-white/10">
                  View public site
                </Link>
              </li>
              <li>
                <form action={signOutAction}>
                  <button type="submit" className="block w-full px-3 py-2 text-left text-periwinkle-soft hover:bg-white/10">
                    Sign out
                  </button>
                </form>
              </li>
            </ul>
          </nav>
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 px-4 py-8 outline-none sm:px-8 lg:px-12 lg:py-12">
          {children}
        </main>
      </div>
    </>
  );
}
