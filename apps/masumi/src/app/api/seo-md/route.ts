import { analyze } from "../../tools/lib/seoExtract";
import { publicUrl } from "../../tools/lib/safeFetch";
import { asError, bodyError, clientIp, hourlyLimiter, json, readJsonBody } from "../../tools/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const limited = hourlyLimiter(Number(process.env.SEO_MD_RATE_LIMIT) || 20);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return bodyError(e);
  }
  const targetUrl = publicUrl(body.url);
  if (!targetUrl) return json({ error: "Enter a complete public website URL." }, 400);
  if (limited(clientIp(req))) {
    return json({ error: "You have reached the hourly limit. Try again later." }, 429, { "Cache-Control": "no-store", "Retry-After": "3600" });
  }
  try {
    const data = await analyze(targetUrl);
    return json({ status: "done", ...data });
  } catch (e) {
    const error = asError(e);
    const timeout = error.name === "AbortError" || /aborted|timeout/i.test(error.message || "");
    const message = timeout
      ? "That site took too long to respond. Try again in a moment."
      : error.statusCode
        ? `That site returned an error (HTTP ${error.statusCode}).`
        : error.message && /HTML page|did not return/i.test(error.message)
          ? error.message
          : "That site could not be reached. Check the URL and try again.";
    return json({ error: message }, timeout ? 504 : 502);
  }
}
