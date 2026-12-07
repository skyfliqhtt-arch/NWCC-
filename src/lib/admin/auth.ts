import "server-only";
import { redirect } from "next/navigation";
import { isPreviewAdminAllowed, isSupabaseConfigured } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";

export type Role = "admin" | "editor" | "music_director";
export const ALL_ROLES: Role[] = ["admin", "editor", "music_director"];

export type Staff = {
  /** preview = development only, seed data, nothing can be saved. live = signed-in Supabase staff member. */
  mode: "preview" | "live";
  role: Role;
  email: string;
  name: string | null;
};

export const ROLE_LABELS: Record<Role, string> = { admin: "Administrator", editor: "Editor", music_director: "Music director" };

/** The signed-in staff member, or null. Always validated against the auth server (never trusts a cookie alone). */
export async function getStaff(): Promise<Staff | null> {
  if (!isSupabaseConfigured) {
    return isPreviewAdminAllowed ? { mode: "preview", role: "admin", email: "preview@localhost", name: "Development preview" } : null;
  }
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return null;
  const { data: profile } = await sb.from("profiles").select("role,full_name,email").eq("id", user.id).maybeSingle();
  if (!profile || !ALL_ROLES.includes(profile.role as Role)) return null;
  return { mode: "live", role: profile.role as Role, email: profile.email as string, name: (profile.full_name as string | null) ?? null };
}

/** Gate for pages and server actions. Redirects visitors who are not staff, or lack the needed role. */
export async function requireStaff(allowed: Role[] = ALL_ROLES): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect(isSupabaseConfigured ? "/admin/login?reason=not-staff" : "/admin/login");
  if (!allowed.includes(staff.role)) redirect("/admin?denied=1");
  return staff;
}
