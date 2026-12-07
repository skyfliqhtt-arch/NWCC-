import { requireStaff } from "@/lib/admin/auth";
import { adminMailingList } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

// Spreadsheet programs run cells that start with = + - @ as formulas; prefix them so subscriber-supplied text can't.
const cell = (v: string) => {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET() {
  await requireStaff(["admin"]);
  const rows = await adminMailingList();
  const lines = ["email,subscribed_at,source,unsubscribed_at", ...rows.map((r) => [r.email, r.subscribed_at, r.source, r.unsubscribed_at ?? ""].map((v) => cell(String(v))).join(","))];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="nwcc-mailing-list.csv"',
      "Cache-Control": "no-store",
    },
  });
}
