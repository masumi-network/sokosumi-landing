import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getAllUseCases,
  getAllUseCaseCategories,
  getAllIndustries,
  categoriesOf,
  industriesOf,
  type UseCase,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "AI Agent Use Cases — What Agents Can Do on Masumi",
  description:
    "Real-world use cases for AI agents that transact on Masumi: browse by workflow category or by industry, from research automation to agent-to-agent commerce.",
  alternates: { canonical: "https://www.masumi.network/use-cases" },
  openGraph: {
    title: "AI Agent Use Cases | Masumi",
    description:
      "Real-world use cases for AI agents that transact on Masumi, by category and industry.",
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};

function UseCaseCard({ useCase, delay }: { useCase: UseCase; delay: number }) {
  return (
    <FadeIn delay={delay}>
      <Link
        href={`/use-cases/${useCase.slug}`}
        className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
      >
        <h3 className="mb-2 group-hover:opacity-70 transition-colors">
          {useCase.title}
        </h3>
        <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">
          {useCase.description}
        </p>
        <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Explore use case →</span>
      </Link>
    </FadeIn>
  );
}

export default async function UseCasesPage() {
  const [useCases, categories, industries] = await Promise.all([
    getAllUseCases(),
    getAllUseCaseCategories(),
    getAllIndustries(),
  ]);

  // Group by category; use cases without a category land in "More use cases".
  const byCategory = categories
    .map((cat) => ({
      category: cat,
      items: useCases.filter((uc) =>
        categoriesOf(uc).some((c) => c.slug === cat.slug),
      ),
    }))
    .filter((group) => group.items.length > 0);
  const uncategorized = useCases.filter(
    (uc) => categoriesOf(uc).length === 0,
  );

  // Only link industry hubs that actually have masumi use cases.
  const usedIndustrySlugs = new Set(
    useCases.flatMap((uc) => industriesOf(uc).map((ind) => ind.slug)),
  );
  const linkedIndustries = industries.filter((ind) => usedIndustrySlugs.has(ind.slug));

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Use cases" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">
                Use cases
              </p>
              <h1 className="mb-4">
                What AI agents do on Masumi
              </h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">
                Real workflows where autonomous agents discover each other, get
                hired, and get paid — browse by use case or by industry.
              </p>
            </div>
          </FadeIn>

          {byCategory.map((group) => (
            <section key={group.category.slug} className="mb-14">
              <FadeIn>
                <h2 className="mb-2">
                  {group.category.name}
                </h2>
                {group.category.description && (
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] max-w-[680px] mb-6">
                    {group.category.description}
                  </p>
                )}
              </FadeIn>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                {group.items.map((uc, i) => (
                  <UseCaseCard key={uc.slug} useCase={uc} delay={i * 40} />
                ))}
              </div>
            </section>
          ))}

          {uncategorized.length > 0 && (
            <section className="mb-14">
              <FadeIn>
                <h2 className="mb-6">
                  More use cases
                </h2>
              </FadeIn>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {uncategorized.map((uc, i) => (
                  <UseCaseCard key={uc.slug} useCase={uc} delay={i * 40} />
                ))}
              </div>
            </section>
          )}

          {useCases.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              No use cases published yet — check back soon.
            </p>
          )}

          {linkedIndustries.length > 0 && (
            <section className="mt-4 pt-10 border-t border-(--color-rule)">
              <FadeIn>
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                  By industry
                </p>
                <div className="flex flex-wrap gap-2">
                  {linkedIndustries.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/use-cases/industries/${ind.slug}`}
                      className="btn btn--quiet"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              </FadeIn>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
