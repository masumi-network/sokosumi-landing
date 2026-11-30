import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getAllIndustries,
  getIndustryBySlug,
  getUseCasesByIndustry,
} from "@/lib/content";

export async function generateStaticParams() {
  try {
    return (await getAllIndustries()).map((ind) => ({ slug: ind.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) return { title: "Industry Not Found" };
  return {
    title: `AI Agent Use Cases for ${industry.name}`,
    description:
      industry.description ??
      `How ${industry.name} teams put AI agents to work with Masumi.`,
    alternates: {
      canonical: `https://www.masumi.network/use-cases/industries/${industry.slug}`,
    },
    openGraph: {
      title: `AI Agent Use Cases for ${industry.name} | Masumi`,
      description:
        industry.description ??
        `How ${industry.name} teams put AI agents to work with Masumi.`,
      images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
    },
  };
}

export default async function IndustryHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) notFound();
  const useCases = await getUseCasesByIndustry(industry.id);

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs
              items={[
                { label: "Use cases", href: "/use-cases" },
                { label: industry.name },
              ]}
            />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">
                Industry
              </p>
              <h1 className="mb-4">
                AI agent use cases for {industry.name}
              </h1>
              {industry.description && (
                <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">
                  {industry.description}
                </p>
              )}
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {useCases.map((uc, i) => (
              <FadeIn key={uc.slug} delay={i * 40}>
                <Link
                  href={`/use-cases/${uc.slug}`}
                  className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
                >
                  <h2 className="text-(length:--text-lead) mb-2 group-hover:opacity-70 transition-colors">
                    {uc.title}
                  </h2>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">
                    {uc.description}
                  </p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Explore use case →</span>
                </Link>
              </FadeIn>
            ))}
          </div>

          {useCases.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              No use cases published for this industry yet —{" "}
              <Link href="/use-cases" className="underline underline-offset-4 hover:opacity-70 transition-colors">
                browse all use cases
              </Link>
              .
            </p>
          )}
        </div>
      </main>
    </>
  );
}
