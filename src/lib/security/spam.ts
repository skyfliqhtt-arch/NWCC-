import "server-only";
import { headers } from "next/headers";

/*
 * Lightweight spam protection for public forms:
 *  1. honeypot field (_hp) — humans never see it; bots fill it
 *  2. minimum fill time (_t) — a form submitted <1.5 s after it rendered is almost certainly a bot
 *  3. per-IP rate limit (in-memory)
 * The in-memory limiter is per server instance, so on serverless hosting it is a speed bump, not a wall.
 * For stronger protection add Cloudflare Turnstile or Vercel Firewall rate-limit rules (see docs/DEPLOYMENT.md).
 */

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function rateLimited(bucket: string): Promise<boolean> {
  const key = `${bucket}:${await clientIp()}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_HITS;
}

export type SpamVerdict = "ok" | "bot" | "too-fast";

export function checkSpamFields(formData: FormData): SpamVerdict {
  if (String(formData.get("_hp") ?? "").trim() !== "") return "bot";
  const t = Number(formData.get("_t"));
  if (Number.isFinite(t) && t > 0 && Date.now() - t < 1500) return "too-fast";
  return "ok";
}
