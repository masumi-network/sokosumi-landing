// Small shared pieces for the free-tool API routes, ported from the old
// sokosumi server.js: client IP, hourly in-memory rate limit, JSON helpers.
import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "no-store" };

export function json(payload: unknown, status = 200, headers: Record<string, string> = NO_STORE) {
  return NextResponse.json(payload, { status, headers });
}

// X-Forwarded-For can be prepended by the client; trust the hop our proxy
// appended (count from the right).
const TRUSTED_HOPS = Number(process.env.TRUSTED_PROXY_HOPS ?? 1);
export function clientIp(req: Request): string {
  const chain = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (TRUSTED_HOPS > 0 && chain.length) return chain[Math.max(0, chain.length - TRUSTED_HOPS)];
  return req.headers.get("x-real-ip") || "unknown";
}

// ponytail: per-instance memory, resets on cold start; move to a shared store if abuse shows up.
export function hourlyLimiter(limit: number) {
  const store = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const windowStart = now - 60 * 60 * 1000;
    const hits = (store.get(ip) || []).filter((t) => t > windowStart);
    if (hits.length >= limit) return true;
    hits.push(now);
    store.set(ip, hits);
    if (store.size > 2000) for (const [k, v] of store) if (!v.some((t) => t > windowStart)) store.delete(k);
    return false;
  };
}

// Body as JSON, capped like the old readJsonBody (8 KB). Throws "too-large" or "invalid-json".
export async function readJsonBody(req: Request, maxBytes = 8192): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("too-large");
  try {
    const parsed = JSON.parse(text || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid-json");
    return parsed;
  } catch {
    throw new Error("invalid-json");
  }
}

export function bodyError(error: unknown) {
  const message = (error as Error).message === "too-large" ? "The request is too large." : "Send a valid JSON request.";
  return json({ error: message }, 400);
}

type ToolError = Error & { status?: number; statusCode?: number; code?: string };
export const asError = (e: unknown): ToolError => (e instanceof Error ? e : new Error(String(e)));
