// AI coworkers and agents (the former Sokosumi catalogue) and the tasks
// each one offers, read from the content export.
import { queryFiles } from "./cms-files";
import { getRequestLocale } from "./request-locale";

export type Vendor = { id: number; name: string; slug: string; description?: string | null; logoUrl?: string | null; logoInvert?: boolean; website?: string | null };
export type Coworker = {
  id: number;
  name: string;
  slug: string;
  /** The product's internal slug; offers are keyed by it when it differs from the public slug (igni ↔ cline-coding-agent). */
  catalogSlug?: string | null;
  kind: "coworker" | "agent";
  vendor?: Vendor | number | null;
  role?: string | null;
  description: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  image?: string | null;
  credits?: number | null;
  rating?: number | null;
  ratingCount?: number;
  runs?: number;
  longBioHtml?: string | null;
  capabilities?: string[] | null;
  featured?: boolean;
  order?: number;
  active?: boolean;
};
export type Offer = {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  agentSlug: string;
  category?: string | null;
  output?: string | null;
  deliverable?: string | null;
  prompt?: string | null;
  outputs?: { url?: string | null; text?: string | null; type?: string | null }[] | null;
  order?: number;
  active?: boolean;
};

export const SIGNUP = "https://app.sokosumi.com/signup";

const allCoworkers = (): Coworker[] => queryFiles<Coworker>("/coworkers?limit=500&sort=order", getRequestLocale()).docs;
export function getCoworkers(): Coworker[] {
  return allCoworkers().filter((c) => c.active !== false);
}
/** True for a slug that existed but was delisted; callers send it to the hub instead of a 404. */
export const isDelisted = (slug: string): boolean => allCoworkers().some((c) => c.slug === slug && c.active === false);
export const getCoworker = (slug: string): Coworker | undefined => getCoworkers().find((c) => c.slug === slug);
export const vendorOf = (c: Coworker): Vendor | null => (c.vendor && typeof c.vendor === "object" ? c.vendor : null);
/** The key an offer's `agentSlug` carries for this coworker. */
export const offerKey = (c: Coworker): string => c.catalogSlug || c.slug;

export function getOffers(agentSlug?: string): Offer[] {
  const all = queryFiles<Offer>("/offers?limit=500&sort=order", getRequestLocale()).docs.filter((o) => o.active !== false);
  return agentSlug ? all.filter((o) => o.agentSlug === agentSlug) : all;
}
export const getOffer = (agentSlug: string, slug: string): Offer | undefined => getOffers(agentSlug).find((o) => o.slug === slug);

/** Curated coworkers first, then single-purpose agents grouped by the company that runs them. */
export function groupedCatalogue(): { coworkers: Coworker[]; vendors: { vendor: Vendor | null; agents: Coworker[] }[] } {
  const all = getCoworkers();
  const coworkers = all.filter((c) => c.kind === "coworker").sort((a, b) => Number(b.featured) - Number(a.featured) || (a.order ?? 0) - (b.order ?? 0));
  const byVendor = new Map<string, { vendor: Vendor | null; agents: Coworker[] }>();
  for (const a of all.filter((c) => c.kind === "agent")) {
    const v = vendorOf(a);
    const key = v ? v.slug : "independent";
    const g = byVendor.get(key) ?? { vendor: v, agents: [] };
    g.agents.push(a);
    byVendor.set(key, g);
  }
  const vendors = [...byVendor.values()].sort((a, b) => b.agents.length - a.agents.length || (a.vendor?.name ?? "zz").localeCompare(b.vendor?.name ?? "zz"));
  return { coworkers, vendors };
}
