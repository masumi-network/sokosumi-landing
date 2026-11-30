import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { getAllTerms } from "@/lib/glossary";
import { type Locale, localePath, alternatesFor, ui } from "@/lib/i18n";
import { LocaleSwitch } from "@/components/LocaleSwitch";

export function buildMetadata(locale: Locale): Metadata {
  const u = ui(locale);
  return {
    title: u("glossaryTitle"),
    description: u("glossaryDescription"),
    alternates: alternatesFor(locale, "/glossary"),
    openGraph: {
      title: `${u("glossaryEyebrow")} | Masumi`,
      description: u("glossaryLede"),
      locale: locale === "de" ? "de_DE" : "en_US",
      images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
    },
  };
}

export async function GlossaryIndexView({ locale }: { locale: Locale }) {
  const u = ui(locale);
  const terms = await getAllTerms(locale);

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3 text-center">
              {u("glossaryEyebrow")}
            </p>
            <h1 className="text-center mb-4">
              {u("glossaryH1")}
            </h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) text-center max-w-[520px] mx-auto mb-14 leading-[1.5]">
              {u("glossaryLede")}
            </p>
            <div className="text-center mb-14 -mt-10">
              <LocaleSwitch locale={locale} path="/glossary" />
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {terms.map((t, i) => (
              <FadeIn key={t.slug} delay={i * 40}>
                <Link
                  href={localePath(locale, `/glossary/${t.slug}`)}
                  className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
                >
                  <h2 className="text-(length:--text-lead) mb-2 group-hover:opacity-70 transition-colors">
                    {t.term}
                  </h2>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">
                    {t.shortDefinition}
                  </p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{u("readDefinition")}</span>
                </Link>
              </FadeIn>
            ))}
          </div>

          {terms.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              {u("noTerms")}
            </p>
          )}
        </div>
      </main>
    </>
  );
}
