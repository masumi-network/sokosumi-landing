import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn } from "@summation/shared";
import { getAllTerms, getTermBySlug, relatedTerms } from "@/lib/glossary";
import { type Locale, localePath, alternatesFor, ui, ui2 } from "@/lib/i18n";

// Slugs come from the English list. Payload keeps one slug per doc across
// locales, so /de/glossary/<slug> resolves the same document with German text.
export async function glossaryParams() {
  try {
    return (await getAllTerms()).map((t) => ({ slug: t.slug }));
  } catch {
    return [];
  }
}

export async function buildTermMetadata(
  locale: Locale,
  params: Promise<{ slug: string }>,
): Promise<Metadata> {
  const { slug } = await params;
  const u2 = ui2(locale);
  const term = await getTermBySlug(slug, locale);
  if (!term) return { title: u2("termNotFound") };
  const heading = u2("whatIs", { term: term.term });
  return {
    title: `${heading} — ${u2("glossarySuffix")}`,
    description: term.shortDefinition,
    alternates: alternatesFor(locale, `/glossary/${term.slug}`),
    openGraph: {
      title: `${heading} | Masumi`,
      description: term.shortDefinition,
      locale: locale === "de" ? "de_DE" : "en_US",
    },
  };
}

export async function GlossaryTermView({
  locale,
  params,
}: {
  locale: Locale;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const u = ui(locale);
  const u2 = ui2(locale);
  const term = await getTermBySlug(slug, locale);
  if (!term) notFound();
  const related = relatedTerms(term);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: term.term,
    description: term.shortDefinition,
    url: `https://www.masumi.network${localePath(locale, `/glossary/${term.slug}`)}`,
    inLanguage: locale,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "Masumi Agentic Payments Glossary",
      url: `https://www.masumi.network${localePath(locale, "/glossary")}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <FadeIn>
            <Link
              href={localePath(locale, "/glossary")}
              className="inline-flex items-center gap-1.5 text-(length:--text-sm) text-(--color-ink-3) hover:opacity-70 transition-colors mb-8"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {u("glossaryEyebrow")}
            </Link>
            <h1 className="mb-4">
              {term.term}
            </h1>
            <p className="text-(length:--text-lead) text-(--color-ink-3) leading-[1.6] mb-10">
              {term.shortDefinition}
            </p>
          </FadeIn>

          <FadeIn delay={80}>
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: term.definitionHtml ?? "" }}
            />
          </FadeIn>

          {related.length > 0 && (
            <FadeIn delay={120}>
              <div className="mt-14 pt-8 border-t border-(--color-rule)">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                  {u("relatedTerms")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {related.map((r) => (
                    <Link
                      key={r.slug}
                      href={localePath(locale, `/glossary/${r.slug}`)}
                      className="btn btn--quiet"
                    >
                      {r.term}
                    </Link>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}

          <FadeIn delay={160}>
            <div className="mt-14 bg-black text-white px-8 py-10 text-center">
              <h2 className="">{u2("ctaHeading")}</h2>
              <p className="text-(length:--text-sm) text-white/60 mt-2 max-w-[400px] mx-auto leading-[1.55]">
                {u2("ctaBody")}
              </p>
              <a
                href="https://www.masumi.network/dev/masumi/documentation"
                className="inline-flex items-center gap-2 text-(length:--text-sm) font-medium bg-white text-(--color-ink) px-6 py-3 rounded-full hover:bg-white/85 transition-colors mt-6"
              >
                {u2("ctaButton")}
              </a>
            </div>
          </FadeIn>
        </div>
      </main>
    </>
  );
}
