// Shared by /vendors and /tasks: the offer↔coworker join and the German strings
// both pages carried on the old site. Offers reference a coworker by the
// product's catalog slug, which differs from the public slug for a few of them
// (igni ↔ cline-coding-agent), so the join key is `catalogSlug || slug`.
import { getCoworkers, getOffers, type Coworker, type Offer, type Vendor } from "@/lib/coworkers";
import { getRequestLocale } from "@/lib/request-locale";

// Fields the export carries that the shared type does not list yet.
export type Cw = Coworker & { catalogSlug?: string | null; profileLlm?: string[] | null; profileHosting?: string | null; syncedAt?: string; updatedAt?: string };
export type VendorDoc = Vendor & { logo?: { url?: string } | null; order?: number; active?: boolean; syncedAt?: string; updatedAt?: string };

export const offerKey = (c: Cw): string => c.catalogSlug || c.slug;

/** Active offers paired with the coworker that runs them; offers for unknown slugs drop out. */
export function joinedOffers(): { o: Offer; c: Cw }[] {
  const byKey = new Map<string, Cw>();
  for (const c of getCoworkers() as Cw[]) {
    byKey.set(c.slug, c);
    byKey.set(offerKey(c), c);
  }
  return getOffers().flatMap((o) => {
    const c = byKey.get(o.agentSlug);
    return c ? [{ o, c }] : [];
  });
}

export const logoUrlOf = (v: Pick<VendorDoc, "logo" | "logoUrl">): string | null => v.logo?.url || v.logoUrl || null;

export const OUTPUT_LABEL: Record<string, { en: string; de: string }> = {
  pdf: { en: "PDF", de: "PDF" },
  doc: { en: "Document", de: "Dokument" },
  slides: { en: "Slides", de: "Folien" },
  sheet: { en: "Sheet", de: "Tabelle" },
  image: { en: "Image", de: "Bild" },
  text: { en: "Text", de: "Text" },
  html: { en: "Web", de: "Web" },
};
export const outputLabel = (type: string | null | undefined, locale = getRequestLocale()) => (OUTPUT_LABEL[type || "text"] || OUTPUT_LABEL.text)[locale];

const CATEGORY_DE: Record<string, string> = {
  Research: "Recherche", Engineering: "Entwicklung", Planning: "Planung", Writing: "Text", Social: "Social Media", Design: "Design",
  Marketing: "Marketing", Prototyping: "Prototypen", Presentations: "Präsentationen", Data: "Daten", Analytics: "Analyse",
  Strategy: "Strategie", Content: "Content", Video: "Video", Other: "Sonstiges",
};
export const categoryLabel = (name: string | null | undefined, locale = getRequestLocale()) => (locale === "de" ? CATEGORY_DE[name || ""] || name : name) || "";

export const numberFormat = (locale = getRequestLocale()) => (locale === "de" ? "de-DE" : "en-US");
export const longDate = (iso: string, locale = getRequestLocale()) =>
  new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export function truncate(s: string | null | undefined, max = 160): string {
  const str = (s || "").trim();
  if (str.length <= max) return str;
  const cut = str.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Picks the locale's copy; `tr(S).x` instead of `S.x[locale]` at every call site. */
export function tr<T extends Record<string, { en: string; de: string }>>(strings: T, locale = getRequestLocale()): { [K in keyof T]: string } {
  const out = {} as { [K in keyof T]: string };
  for (const k in strings) out[k] = strings[k][locale] || strings[k].en;
  return out;
}

export const COMMON = {
  home: { en: "Home", de: "Startseite" },
  vendors: { en: "Vendors", de: "Anbieter" },
  startFree: { en: "Start free", de: "Kostenlos starten" },
  meetCoworkers: { en: "meet the coworkers", de: "lernen Sie die KI-Mitarbeiter kennen" },
  view: { en: "View", de: "Ansehen" },
  and: { en: " and ", de: " und " },
  marketplace: { en: "Marketplace", de: "Marktplatz" },
  type: { en: "Type", de: "Art" },
};
