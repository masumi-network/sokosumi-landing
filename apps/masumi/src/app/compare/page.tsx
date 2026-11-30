import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { cmsFileUrl } from "@/lib/cms";
import { getAllComparisons, comparisonLogo } from "@/lib/content";
import { getAllPairs, pairCopy, pairLogo } from "@/lib/compare-pairs";
import { getRequestLocale } from "@/lib/request-locale";

export const metadata: Metadata = {
  title: "Compare — Masumi vs. Alternatives",
  description:
    "How Masumi stacks up against other agent payment and commerce protocols: feature-by-feature comparisons to help you pick the right stack.",
  alternates: { canonical: "https://www.masumi.network/compare" },
  openGraph: {
    title: "Compare | Masumi",
    description:
      "How Masumi stacks up against other agent payment and commerce protocols.",
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};

export default async function ComparePage() {
  const comparisons = await getAllComparisons();
  const pairs = getAllPairs();

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Compare" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">
                Compare
              </p>
              <h1 className="mb-4">
                Masumi vs. the alternatives
              </h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">
                Honest, feature-by-feature comparisons with other agent payment
                and commerce stacks.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {comparisons.map((comparison, i) => {
              const logo = comparisonLogo(comparison);
              return (
                <FadeIn key={comparison.slug} delay={i * 40}>
                  <Link
                    href={`/compare/${comparison.slug}`}
                    className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      {logo?.url && (
                        <img
                          src={cmsFileUrl(logo.url)}
                          alt={logo.alt ?? comparison.competitor}
                          className="h-7 w-auto object-contain"
                        />
                      )}
                      <span className="text-(length:--text-sm) font-medium text-(--color-ink-3)">
                        Masumi vs. {comparison.competitor}
                      </span>
                    </div>
                    <h2 className="text-(length:--text-lead) mb-2 group-hover:opacity-70 transition-colors">
                      {comparison.title}
                    </h2>
                    <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">
                      {comparison.description}
                    </p>
                    <span className="text-(length:--text-xs) text-(--color-ink) mt-4">See comparison →</span>
                  </Link>
                </FadeIn>
              );
            })}
          </div>

          {pairs.length > 0 && (
            <section className="mt-20">
              <div className="mb-10 text-center">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">Tool comparisons</p>
                <h2 className="mb-3">Two tools, side by side</h2>
                <p className="text-(length:--text-sm) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">Prices, limits and who each one fits. Checked against the vendors&rsquo; own pages.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pairs.map((p, i) => (
                  <FadeIn key={p.slug} delay={i * 30}>
                    <Link href={`/compare/${p.slug}`} className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)">
                      <div className="flex items-center gap-3 mb-4">
                        {pairLogo(p.a.key) && <img src={pairLogo(p.a.key)} alt={p.a.name} className="h-7 w-auto object-contain" />}
                        {pairLogo(p.b.key) && <img src={pairLogo(p.b.key)} alt={p.b.name} className="h-7 w-auto object-contain" />}
                        <span className="text-(length:--text-sm) font-medium text-(--color-ink-3)">{p.a.name} vs {p.b.name}</span>
                      </div>
                      <h3 className="mb-2 group-hover:opacity-70 transition-colors">{pairCopy(p, getRequestLocale()).c.title}</h3>
                      <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">{pairCopy(p, getRequestLocale()).c.description}</p>
                      <span className="text-(length:--text-xs) text-(--color-ink) mt-4">See comparison →</span>
                    </Link>
                  </FadeIn>
                ))}
              </div>
            </section>
          )}
          {comparisons.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              No comparisons published yet — check back soon.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
