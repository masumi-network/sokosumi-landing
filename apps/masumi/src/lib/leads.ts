// Lead forms (sales, support, agent listing): validate, then notify by email
// through Resend. The old site stored leads in the CMS first; the CMS is
// gone, so the email is the copy of record and must succeed.
//
// Env (same names as the old server):
//   RESEND_API_KEY        required to send
//   SALES_NOTIFY_EMAIL    default info@sokosumi.com
//   SUPPORT_NOTIFY_EMAIL  default support@sokosumi.com
//   SALES_FROM_EMAIL      verified Resend sender, default noreply@sokosumi.com

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
export const SALES_TO = process.env.SALES_NOTIFY_EMAIL || "info@sokosumi.com";
export const SUPPORT_TO = process.env.SUPPORT_NOTIFY_EMAIL || "support@sokosumi.com";
const FROM = process.env.SALES_FROM_EMAIL || "Sokosumi <noreply@sokosumi.com>";

const MAX_FIELD = 4000;
const TEAM_SIZES = new Set(["1-10", "11-50", "51-200", "200+"]);
const EMAIL_RE = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/;
const SPAM_RE = /\bcom owner\b|\bsokosumi com\b|web visitors into leads|freeb2bdata|bonusbacklinks|daily (seo )?backlinks/i;

export type Body = Record<string, string | string[] | undefined>;
type Result = { ok: true } | { ok: false; error: string };

const clean = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x).trim()).join(", ") : String(v ?? "").trim()).slice(0, MAX_FIELD);
const isSpam = (b: Body) => Boolean(clean(b.website)) || SPAM_RE.test(`${clean(b.name)} ${clean(b.email)} ${clean(b.company)} ${clean(b.message)}`);

async function send(to: string, replyTo: string, subject: string, text: string): Promise<Result> {
  if (!RESEND_API_KEY) {
    console.error("[leads] RESEND_API_KEY not set");
    return { ok: false, error: `We could not record that right now. Please email ${to} directly.` };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${RESEND_API_KEY}` },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: replyTo, subject, text }),
  });
  if (!res.ok) {
    console.error("[leads] Resend failed:", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return { ok: false, error: `We could not record that right now. Please email ${to} directly.` };
  }
  return { ok: true };
}

const line = (k: string, v?: string) => (v ? `${k}: ${v}\n` : "");

export async function submitLead(b: Body, source: string): Promise<Result> {
  if (isSpam(b)) return { ok: false, error: "spam" };
  const name = clean(b.name), email = clean(b.email), company = clean(b.company), message = clean(b.message);
  const requestType = b.requestType === "reply" ? "reply" : "meeting";
  const teamSize = TEAM_SIZES.has(String(b.teamSize)) ? String(b.teamSize) : undefined;
  if (name.length < 2) return { ok: false, error: "Please add your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please add a valid email address." };
  if (message.length < 10) return { ok: false, error: "Please tell us a little about what you need." };
  return send(
    SALES_TO,
    email,
    `Sokosumi: ${requestType === "meeting" ? "meeting request" : "inquiry"} from ${name}${company ? ` (${company})` : ""}`,
    `New Talk to Sales inquiry from sokosumi.com\n\n${line("Name", name)}${line("Email", email)}${line("Company", company)}${line("Team size", teamSize)}${line("Wants", requestType === "meeting" ? "a meeting" : "a reply by email")}${line("Page", source)}\nMessage:\n${message}\n`,
  );
}

export async function submitSupport(b: Body, source: string): Promise<Result> {
  if (isSpam(b)) return { ok: false, error: "spam" };
  const name = clean(b.name), email = clean(b.email), message = clean(b.message), taskLink = clean(b.taskLink);
  if (name.length < 2) return { ok: false, error: "Please add your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please add a valid email address." };
  if (message.length < 10) return { ok: false, error: "Please describe what happened." };
  return send(
    SUPPORT_TO,
    email,
    `Sokosumi support: ${name}`,
    `New support request from sokosumi.com\n\n${line("Name", name)}${line("Email", email)}${line("Task or job", taskLink)}${line("Page", source)}\nWhat happened:\n${message}\n`,
  );
}

export const LISTING_FIELDS: [string, string][] = [
  ["checklist", "Pre-listing checklist"],
  ["preprodLink", "Preprod listing link"],
  ["agentName", "Agent name"],
  ["purpose", "Intended purpose"],
  ["description", "Description"],
  ["features", "Key features"],
  ["limitations", "Known limitations"],
  ["techStack", "Tech stack"],
  ["riskClass", "EU AI Act classification"],
  ["termsOfUse", "Terms of use"],
  ["fullName", "Full name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["address", "Address"],
  ["company", "Company"],
  ["taxId", "Tax identification number"],
  ["registrationNumber", "Company registration number"],
  ["basedInEu", "Based in the EU"],
];

export async function submitListing(b: Body, source: string): Promise<Result> {
  if (isSpam(b)) return { ok: false, error: "spam" };
  const v: Record<string, string> = {};
  for (const [name] of LISTING_FIELDS) v[name] = clean(b[name]);
  if (v.agentName.length < 2) return { ok: false, error: "Please add the name of the agent." };
  if (!EMAIL_RE.test(v.email)) return { ok: false, error: "Please add a valid email address." };
  if (v.fullName.length < 2) return { ok: false, error: "Please add your name." };
  if (v.description.length < 10) return { ok: false, error: "Please add a description of the agent." };
  if (!v.riskClass) return { ok: false, error: "Please classify the agent under the EU AI Act." };
  const missing = LISTING_FIELDS.filter(([n]) => !v[n]).map(([, label]) => label);
  if (missing.length) return { ok: false, error: `Still missing: ${missing.join(", ")}.` };
  return send(
    SUPPORT_TO,
    v.email,
    `Sokosumi agent listing: ${v.agentName}${v.company ? ` (${v.company})` : ""}`,
    `New agent listing submission from sokosumi.com\n\nPage: ${source}\n\n${LISTING_FIELDS.map(([n, label]) => `${label}:\n${v[n]}\n`).join("\n")}`,
  );
}

// ponytail: per-instance in-memory limit (5 per IP per hour); shared store if abuse shows up
const HITS = new Map<string, number[]>();
export function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (HITS.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (hits.length >= 5) return true;
  hits.push(now);
  HITS.set(ip, hits);
  if (HITS.size > 5000) HITS.clear();
  return false;
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";

/** Form body as a plain object; repeated keys (checkbox groups) become arrays. */
export async function formBody(req: Request, maxBytes: number): Promise<Body | null> {
  const raw = await req.text();
  if (raw.length > maxBytes) return null;
  const params = new URLSearchParams(raw);
  const body: Body = {};
  for (const key of new Set(params.keys())) {
    const all = params.getAll(key);
    body[key] = all.length > 1 ? all : all[0];
  }
  return body;
}

/** Post/redirect/get: back to the page with ?sent=1 or ?error=…, in the locale the form came from. */
export function redirectBack(req: Request, page: string, params: Record<string, string>): Response {
  const from = new URL(req.headers.get("referer") || "/", "https://x").pathname;
  const de = from === "/de" || from.startsWith("/de/");
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v)));
  return new Response(null, { status: 303, headers: { Location: `${de ? "/de" : ""}${page}?${qs}`, "Cache-Control": "no-store" } });
}
