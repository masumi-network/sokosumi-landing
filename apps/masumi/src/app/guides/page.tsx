import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getAllGuides,
  GUIDE_CATEGORIES,
  GUIDE_CATEGORY_LABELS,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Guides — Build and Ship on Masumi",
  description:
    "Step-by-step guides for building on the Masumi payment network: getting started, integrations, agent workflows, and advanced topics.",
  alternates: { canonical: "https://www.masumi.network/guides" },
  openGraph: {
    title: "Guides | Masumi",
    description:
      "Step-by-step guides for building on the Masumi payment network.",
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};

export default async function GuidesPage() {
  const guides = await getAllGuides();

  const groups = GUIDE_CATEGORIES.map((category) => ({
    category,
    items: guides
      .filter((g) => g.category === category)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Guides" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">
                Guides
              </p>
              <h1 className="mb-4">
                Build and ship on Masumi
              </h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[520px] mx-auto leading-[1.5]">
                Step-by-step guides — from your first agent payment to advanced
                integrations.
              </p>
            </div>
          </FadeIn>

          {groups.map((group) => (
            <section key={group.category} className="mb-14">
              <FadeIn>
                <h2 className="mb-6">
                  {GUIDE_CATEGORY_LABELS[group.category]}
                </h2>
              </FadeIn>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.items.map((guide, i) => (
                  <FadeIn key={guide.slug} delay={i * 40}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
                    >
                      <h3 className="mb-2 group-hover:opacity-70 transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] flex-1">
                        {guide.description}
                      </p>
                      <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Read guide →</span>
                    </Link>
                  </FadeIn>
                ))}
              </div>
            </section>
          ))}

          {guides.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              No guides published yet — check back soon.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
