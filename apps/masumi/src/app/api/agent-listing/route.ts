import { LISTING_FIELDS, clientIp, formBody, rateLimited, redirectBack, submitListing } from "@/lib/leads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE = "/list-your-agent";

export async function POST(req: Request) {
  const back = (p: Record<string, string>) => redirectBack(req, PAGE, p);
  if (rateLimited(clientIp(req))) return back({ error: "Too many requests just now. Please try again shortly." });
  const body = await formBody(req, 256 * 1024);
  if (!body) return back({ error: "That submission is too long." });
  const result = await submitListing(body, PAGE);
  if (result.ok || result.error === "spam") return back({ sent: "1" });
  const echo: Record<string, string> = { error: result.error };
  for (const [name] of LISTING_FIELDS) {
    const v = body[name];
    if (v) echo[name] = Array.isArray(v) ? v.join("|") : v;
  }
  return back(echo);
}
