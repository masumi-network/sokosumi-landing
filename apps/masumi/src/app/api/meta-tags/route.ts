import { generate } from "../../tools/lib/metaTags";
import { publicUrl } from "../../tools/lib/safeFetch";
import { asError, bodyError, clientIp, hourlyLimiter, json, readJsonBody } from "../../tools/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Pays per run (one model call plus one page fetch), so the lowest ceiling of the tools.
const limited = hourlyLimiter(Number(process.env.META_TAGS_RATE_LIMIT) || 15);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return bodyError(e);
  }
  let targetUrl: string | null = null;
  if (body.url) {
    targetUrl = publicUrl(body.url);
    if (!targetUrl) return json({ error: "Enter a complete public page URL, or leave the URL empty and describe the page." }, 400);
  }
  if (limited(clientIp(req))) {
    return json({ error: "You have reached the hourly limit. Try again later." }, 429, { "Cache-Control": "no-store", "Retry-After": "3600" });
  }
  try {
    const { topic, keyword, brand } = body;
    return json(await generate({ url: targetUrl, topic, keyword, brand }));
  } catch (e) {
    const error = asError(e);
    if (error.code === "no-key") return json({ error: "The generator is temporarily unavailable." }, 503);
    const timeout = error.name === "AbortError" || /aborted|timeout/i.test(error.message || "");
    const message = timeout
      ? "That site took too long to respond. Try again in a moment."
      : error.statusCode
        ? `That site returned an error (HTTP ${error.statusCode}).`
        : error.message || "The generator did not work. Try again in a moment.";
    return json({ error: message }, timeout ? 504 : 502);
  }
}
