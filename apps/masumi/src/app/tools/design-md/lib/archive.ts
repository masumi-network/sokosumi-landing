// The public archive of analyses: one entry per host, each with a stable
// slug under /tools/design-md/analysis/<slug>. Ported from the Sokosumi
// site, rules included: the slug is the host minus its last label when
// that is unique, only a curated set of hosts is indexable, and a short
// list of abusive hosts is gone for good.
import { getAll, type SavedExtraction } from "./store";

export type ArchiveEntry = SavedExtraction & { slug: string; aliases: string[] };

/** Brands with measured "<brand> design md" searches, references marketing teams study, and our own sites. */
export const INDEXED_HOSTS = new Set([
  "linear.app", "notion.so", "stripe.com", "figma.com", "shopify.com",
  "cloudflare.com", "shadcn.io", "apple.com", "airbnb.it", "duolingo.com",
  "spotify.com", "samsung.com", "mercedes-benz.com", "porsche.com",
  "redbull.com", "patagonia.com", "klarna.com", "wise.com", "mailchimp.com",
  "linkedin.com", "instagram.com", "youtube.com", "openai.com", "chatgpt.com",
  "anthropic.com", "perplexity.ai", "pwc.com", "kpmg.com",
  "sokosumi.com", "masumi.network", "masumi.ai",
]);
/** Piracy mirrors, porn and follower panels that ran themselves through the generator for a page on a clean domain. */
const BLOCKED_HOSTS = new Set([
  "cinejoy.to", "cinehd.app", "z2.idlixku.com", "g.shinigami.asia",
  "mobomovies.net", "jut-su.net", "moviebox.pk", "ppv.st", "apk2me.com",
  "gplvault.com", "unsmm.com", "numberpanel.tech", "spideytracker.net",
  "stalkr.ai", "wankzvr.com", "voyeurverite.com", "fapify.com",
  "1xlite-11151.pro", "olymptrade-ae.com", "x444storez.syncxs.xyz",
  "hack.redlimit.id",
]);

const host = (hostname: string) => String(hostname || "").toLowerCase().replace(/^www\./, "");
const hyphen = (value: string) => value.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const shortHost = (hostname: string) => {
  const parts = host(hostname).split(".");
  return parts.length > 1 ? parts.slice(0, -1).join(".") : parts[0];
};

function assignSlugs(entries: SavedExtraction[]): ArchiveEntry[] {
  const counts = new Map<string, number>();
  for (const e of entries) {
    const s = hyphen(shortHost(e.hostname));
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  return entries.map((e) => {
    const short = hyphen(shortHost(e.hostname));
    const full = hyphen(host(e.hostname));
    const slug = short.length >= 3 && counts.get(short) === 1 ? short : full;
    return { ...e, slug, aliases: [full, short].filter((a) => a && a !== slug) };
  });
}

let cache: { at: number; entries: ArchiveEntry[] } | null = null;
const TTL = 5 * 60 * 1000;

/** Newest entry per host, blocked hosts removed. Cached per process for five minutes. */
export async function listArchive(): Promise<ArchiveEntry[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.entries;
  const raw = await getAll(5000);
  const seen = new Set<string>();
  const entries = assignSlugs(
    raw.filter((e) => {
      const h = host(e.hostname);
      if (!h || BLOCKED_HOSTS.has(h) || seen.has(h)) return false;
      seen.add(h);
      return true;
    }),
  );
  cache = { at: Date.now(), entries };
  return entries;
}

export async function archiveBySlug(slug: string): Promise<ArchiveEntry | null> {
  const wanted = String(slug || "").toLowerCase();
  const entries = await listArchive();
  return entries.find((e) => e.slug === wanted) ?? entries.find((e) => e.aliases.includes(wanted)) ?? null;
}

export const archivePath = (e: { slug: string }) => `/tools/design-md/analysis/${e.slug}`;
export const isIndexable = (e: { hostname: string }) => INDEXED_HOSTS.has(host(e.hostname));
const goneSlugs = new Set([...BLOCKED_HOSTS].flatMap((h) => [hyphen(h), hyphen(shortHost(h))]));
export const isGone = (slug: string) => goneSlugs.has(String(slug || "").toLowerCase());

/** Eight neighbours in a rotating window after this entry, so inbound links spread evenly. */
export function relatedTo(all: ArchiveEntry[], entry: ArchiveEntry, n = 8): ArchiveEntry[] {
  const here = Math.max(0, all.findIndex((e) => e.id === entry.id));
  const others = all.filter((e) => e.id !== entry.id);
  if (!others.length) return [];
  const start = here % others.length;
  return others.slice(start).concat(others.slice(0, start)).slice(0, n);
}

/** The longest title that still fits 60 characters, so the brand and "DESIGN.md" always survive. */
export function analysisTitle(name: string): string {
  for (const tail of [" DESIGN.md: colors, type, components | Masumi", " DESIGN.md: colors, type, components", " DESIGN.md: colors and type", " DESIGN.md"]) {
    if ((name + tail).length <= 60) return name + tail;
  }
  return `${name.slice(0, 60 - " DESIGN.md".length - 1)}… DESIGN.md`;
}
