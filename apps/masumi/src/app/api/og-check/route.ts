import { inspect } from "../../tools/lib/ogCheck";
import { asError, clientIp, hourlyLimiter, json } from "../../tools/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = hourlyLimiter(Number(process.env.OG_CHECK_RATE_LIMIT) || 30);

// A GET so a result URL is shareable and a CDN can collapse repeats.
export async function GET(req: Request) {
  if (limited(clientIp(req))) return json({ error: "That is a lot of checks in one hour. Give it a few minutes." }, 429);
  try {
    const report = await inspect(new URL(req.url).searchParams.get("url"));
    return json(report, 200, { "Cache-Control": "public, max-age=60, s-maxage=300" });
  } catch (e) {
    const error = asError(e);
    const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 502;
    return json({ error: error.message || "That check did not work. Try again." }, status);
  }
}
