// Shared bits for the pages ported from sokosumi.com: the German dictionary
// the old templates used (English string in, German out), the site config
// that used to be a CMS global, and the few constants the pages share.
import DE from "../../content/sokosumi-de.json";
import siteConfig from "../../content/sokosumi-site-config.json";
import type { Locale } from "./i18n";
import { getRequestLocale } from "./request-locale";

export const APP = "https://app.sokosumi.com";
export const SIGNUP = `${APP}/signup`;
export const SALES_URL = "/contact/sales";
export const SUPPORT_URL = "/contact/support";
export const SITE_CONFIG = siteConfig;

type Vars = Record<string, string | number>;
const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s);

/** t("English string", vars) for the given locale; falls back to English. */
export function tr(locale: Locale = getRequestLocale()) {
  const dict = DE as Record<string, string>;
  return (key: string, vars?: Vars): string => fill(locale === "de" && dict[key] ? dict[key] : key, vars);
}

export const faqLd = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
