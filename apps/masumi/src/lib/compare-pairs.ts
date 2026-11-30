// Tool-vs-tool comparison pages ("Codex vs Claude Code"), ported from the
// Sokosumi site. Each pair is one JSON file under content/compare-pairs with
// English and German copy; this module turns a pair into the same block
// layout the CMS comparisons use, so RenderBlocks draws it unchanged.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { PageBlock } from "@/components/CmsBlocks";
import type { Locale } from "./i18n";

type Tool = { key: string; name: string; url: string };
type Copy = {
  title: string;
  metaTitle?: string;
  description: string;
  intro: string;
  glance: [string, string, string][];
  pickA: { heading: string; points: string[] };
  pickB: { heading: string; points: string[] };
  limits: { a: string[]; b: string[] };
  verdict: string;
  bridge: { heading: string; text: string; points: string[]; links?: string[] };
  faq?: [string, string][];
};
export type ComparePair = {
  slug: string;
  a: Tool;
  b: Tool;
  checked?: string;
  published?: string;
  sources?: string[];
  en: Copy;
  de?: Partial<Copy>;
};

const DIR = path.join(process.cwd(), "content", "compare-pairs");
const MEDIA = path.join(process.cwd(), "content", "cms", "media-index.json");
const SIGNUP = "https://app.sokosumi.com/signup";

let pairs: ComparePair[] | null = null;
let logos: Record<string, string> | null = null;

export function getAllPairs(): ComparePair[] {
  if (pairs) return pairs;
  pairs = readdirSync(DIR)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => JSON.parse(readFileSync(path.join(DIR, f), "utf8")) as ComparePair)
    .sort((x, y) => x.slug.localeCompare(y.slug));
  return pairs;
}

export const getPair = (slug: string): ComparePair | undefined => getAllPairs().find((p) => p.slug === slug);

/** Tool logos were CMS media; the pair file names them by key, _logos.json maps key → media id. */
export function pairLogo(key: string): string | undefined {
  if (!logos) {
    const ids = JSON.parse(readFileSync(path.join(DIR, "_logos.json"), "utf8")) as Record<string, number>;
    const files = Object.fromEntries(
      (JSON.parse(readFileSync(MEDIA, "utf8")) as { id: number | string; filename: string }[]).map((m) => [String(m.id), m.filename]),
    );
    logos = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, files[String(id)] ? `/cms-media/${files[String(id)]}` : ""]));
  }
  return logos[key] || undefined;
}

const T = {
  en: { compare: "Compare", glance: "{a} vs {b} at a glance", limits: "Where each one falls short", verdict: "{a} or {b}: the verdict", third: "A third option", start: "Start free", questions: "{a} vs {b}: questions", sources: "Sources", checked: "Checked {date}", cta: "See the difference on one task", ctaSub: "Brief a coworker, get the file back, and compare." },
  de: { compare: "Vergleich", glance: "{a} vs {b} auf einen Blick", limits: "Wo beide an Grenzen stoßen", verdict: "{a} oder {b}: das Fazit", third: "Eine dritte Option", start: "Kostenlos starten", questions: "{a} vs {b}: Fragen", sources: "Quellen", checked: "Geprüft am {date}", cta: "Der Unterschied an einer Aufgabe", ctaSub: "Einen Coworker briefen, die Datei zurückbekommen, vergleichen." },
} as const;
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (items: string[]) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

/** German copy falls back to English field by field; `translated` says whether the page should be indexed in that locale. */
export function pairCopy(p: ComparePair, locale: Locale): { c: Copy; translated: boolean } {
  if (locale === "de" && p.de && p.de.title) return { c: { ...p.en, ...p.de } as Copy, translated: true };
  return { c: p.en, translated: locale === "en" };
}

export function pairBlocks(p: ComparePair, locale: Locale): PageBlock[] {
  const { c } = pairCopy(p, locale);
  const t = T[locale];
  const names = { a: p.a.name, b: p.b.name };
  const checked = p.checked
    ? new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(p.checked))
    : null;
  const blocks: PageBlock[] = [
    { blockType: "hero", eyebrow: t.compare, heading: c.title, subheading: checked ? `${c.intro} ${fill(t.checked, { date: checked })}.` : c.intro },
    {
      blockType: "comparisonTable",
      heading: fill(t.glance, names),
      columns: [{ label: p.a.name }, { label: p.b.name }],
      rows: c.glance.map(([label, va, vb]) => ({ label, cells: [{ value: va }, { value: vb }] })),
    },
    { blockType: "checklist", heading: c.pickA.heading, items: c.pickA.points.map((text) => ({ text })) },
    { blockType: "checklist", heading: c.pickB.heading, items: c.pickB.points.map((text) => ({ text })) },
    {
      blockType: "richText",
      contentHtml: `<h2>${esc(t.limits)}</h2><h3>${esc(p.a.name)}</h3>${list(c.limits.a)}<h3>${esc(p.b.name)}</h3>${list(c.limits.b)}<h2>${esc(fill(t.verdict, names))}</h2><p>${esc(c.verdict)}</p>`,
    },
    { blockType: "checklist", heading: c.bridge.heading, intro: c.bridge.text, items: c.bridge.points.map((text) => ({ text })) },
  ];
  if (c.faq?.length) blocks.push({ blockType: "faq", heading: fill(t.questions, names), items: c.faq.map(([question, answer]) => ({ question, answer })) });
  if (p.sources?.length)
    blocks.push({ blockType: "richText", contentHtml: `<h2>${esc(t.sources)}</h2><ol>${p.sources.map((s) => `<li><a href="${esc(s)}" rel="nofollow noreferrer">${esc(s)}</a></li>`).join("")}</ol>` });
  blocks.push({ blockType: "ctaBand", heading: t.cta, subheading: t.ctaSub, ctaLabel: t.start, ctaHref: SIGNUP });
  return blocks;
}
