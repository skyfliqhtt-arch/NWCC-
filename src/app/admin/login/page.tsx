import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/layout/Logo";
import { signOutAction } from "@/lib/admin/actions";
import { getStaff } from "@/lib/admin/auth";
import { isPreviewAdminAllowed, isSupabaseConfigured } from "@/lib/env";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  const staff = await getStaff();
  if (staff) redirect("/admin");

  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <Logo className="mb-10 self-start" />
      <h1 className="display display-lg text-navy">Staff sign-in</h1>

      {!isSupabaseConfigured ? (
        <div className="mt-6 space-y-4 text-ink-soft">
          <p className="border-l-4 border-navy bg-paper p-4">
            {isPreviewAdminAllowed
              ? "Sign-in is not available in development preview because no Supabase project is connected."
              : "The admin portal is not available: this site has no Supabase project configured. Set the environment variables listed in .env.example."}
          </p>
        </div>
      ) : (
        <>
          {reason === "not-staff" && (
            <p role="alert" className="mt-6 border-l-4 border-burgundy bg-paper p-4 text-ink-soft">
              That account is not set up as NWCC staff. Ask an administrator to add you, or sign in with a different account.
            </p>
          )}
          <p className="mt-3 text-ink-soft">Only invited NWCC administrators, editors and music directors can sign in.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
          {reason === "not-staff" && (
            <form action={signOutAction} className="mt-6">
              <button type="submit" className="link text-sm">
                Sign out of the current account
              </button>
            </form>
          )}
        </>
      )}
    </main>
  );
}
