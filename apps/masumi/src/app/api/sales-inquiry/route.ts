import { clientIp, formBody, rateLimited, redirectBack, submitLead } from "@/lib/leads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE = "/contact/sales";
const ECHO = ["name", "email", "company", "teamSize", "message", "requestType"];

export async function POST(req: Request) {
  const back = (p: Record<string, string>) => redirectBack(req, PAGE, p);
  if (rateLimited(clientIp(req))) return back({ error: "Too many requests just now. Please try again shortly." });
  const body = await formBody(req, 64 * 1024);
  if (!body) return back({ error: "That message is too long." });
  const result = await submitLead(body, String(body.source || PAGE));
  if (result.ok || result.error === "spam") return back({ sent: "1" });
  return back({ error: result.error, ...Object.fromEntries(ECHO.map((k) => [k, String(body[k] ?? "")])) });
}
