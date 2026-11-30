import { rateLimited, save } from "../../tools/lib/marketing";
import { bodyError, clientIp, json, readJsonBody } from "../../tools/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The free-tools email gate posts here; rows land in the marketing Neon
// database (DATABASE_URL), with the consent wording stored per row.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return bodyError(e);
  }
  if (rateLimited(clientIp(req))) {
    return json({ error: "Too many submissions. Try again later." }, 429, { "Cache-Control": "no-store", "Retry-After": "3600" });
  }
  try {
    const out = await save(body);
    if (!out.ok) return out.error === "spam" ? json({ ok: true }) : json({ error: out.error }, 400);
    return json({ ok: true });
  } catch (e) {
    console.error("[tool-email] save failed:", (e as Error).message);
    return json({ error: "We could not save that right now. Try again in a moment." }, 502);
  }
}
