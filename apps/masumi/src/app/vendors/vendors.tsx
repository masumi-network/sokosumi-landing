// The vendor roster with every number computed from the catalogue, so the
// pages stay true without editing (same rule as the old site).
import { loadCollection } from "@/lib/cms-files";
import { getCoworkers, type Offer } from "@/lib/coworkers";
import { getRequestLocale } from "@/lib/request-locale";
import { joinedOffers, logoUrlOf, offerKey, type Cw, type VendorDoc } from "@/app/tasks/catalogue";

export type VendorRow = VendorDoc & { curated: Cw[]; agents: Cw[]; offers: { o: Offer; c: Cw }[]; models: string[]; regions: string[]; totalRuns: number };

const vendorSlugOf = (c: Cw) => (c.vendor && typeof c.vendor === "object" ? c.vendor.slug : null);

export function vendorRows(): VendorRow[] {
  const vendors = (loadCollection("vendors", getRequestLocale()) as unknown as VendorDoc[]).filter((v) => v.active !== false);
  const coworkers = getCoworkers() as Cw[];
  const offers = joinedOffers();
  return vendors
    .map((v) => {
      const mine = coworkers.filter((c) => vendorSlugOf(c) === v.slug);
      const keys = new Set(mine.map(offerKey));
      const agents = mine.filter((c) => c.kind === "agent");
      return {
        ...v,
        curated: mine.filter((c) => c.kind === "coworker"),
        agents,
        offers: offers.filter(({ o }) => keys.has(o.agentSlug)),
        models: [...new Set(mine.flatMap((c) => c.profileLlm || []))],
        regions: [...new Set(mine.map((c) => (c.profileHosting || "").trim()).filter(Boolean))],
        totalRuns: agents.reduce((n, c) => n + (c.runs || 0), 0),
      };
    })
    // Vendor with nothing listed is not shown: an empty storefront reads as broken.
    .filter((v) => v.curated.length + v.agents.length > 0)
    .sort((a, b) => (a.order || 100) - (b.order || 100) || b.curated.length - a.curated.length || b.agents.length - a.agents.length || a.name.localeCompare(b.name));
}

export const getVendorRow = (slug: string) => vendorRows().find((v) => v.slug === slug);

export function VendorLogo({ v, className = "h-6" }: { v: { logoInvert?: boolean; logo?: { url?: string } | null; logoUrl?: string | null }; className?: string }) {
  const url = logoUrlOf(v);
  if (!url) return null;
  // Synced marketplace wordmarks are white on transparent; `invert` flattens them to ink.
  return <img src={url} alt="" className={`${className} w-auto max-w-[160px] object-contain ${!v.logo?.url && v.logoInvert ? "invert" : ""}`} loading="lazy" />;
}
