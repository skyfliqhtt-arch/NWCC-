import { SettingsForm } from "@/components/admin/SettingsForm";
import { saveSettingsAction } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { adminSettings } from "@/lib/admin/data";
import { SETTING_DEFS } from "@/lib/settings/defs";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const staff = await requireStaff(["admin"]);
  const current = await adminSettings();

  const groups: { name: string; items: { def: (typeof SETTING_DEFS)[number]; value: string | boolean | string[] | number | null; needsReview: boolean }[] }[] = [];
  for (const def of SETTING_DEFS) {
    let g = groups.find((x) => x.name === def.group);
    if (!g) groups.push((g = { name: def.group, items: [] }));
    g.items.push({ def, value: current[def.key]?.value ?? def.default, needsReview: current[def.key]?.needsReview ?? Boolean(def.review) });
  }

  return (
    <div className="max-w-3xl">
      <h1 className="display display-xl text-navy">Site settings</h1>
      <p className="mt-2 text-ink-soft">
        Contact details, the registration link, donation information and more live here, in one place. Items marked “Needs confirmation” stay flagged on the dashboard until you tick “I have confirmed this value”.
      </p>
      {staff.mode === "preview" && <p className="mt-6 border-l-4 border-navy bg-paper p-4 text-sm text-ink-soft">Development preview: these are the default values. Saving is disabled until Supabase is connected.</p>}
      <div className="mt-10">
        <SettingsForm groups={groups} action={saveSettingsAction} />
      </div>
    </div>
  );
}
