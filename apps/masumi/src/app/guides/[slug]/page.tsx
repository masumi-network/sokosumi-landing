import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  getAllGuides,
  getGuideBySlug,
  relatedGuides,
  GUIDE_CATEGORY_LABELS,
} from "@/lib/content";

export async function generateStaticParams() {
  try {
    return (await getAllGuides()).map((g) => ({ slug: g.slug }));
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
  const guide = await getGuideBySlug(slug);
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `https://www.masumi.network/guides/${guide.slug}` },
    openGraph: {
      title: `${guide.title} | Masumi Guides`,
      description: guide.description,
      images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) notFound();
  const related = relatedGuides(guide);

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <FadeIn>
            <Breadcrumbs
              items={[{ label: "Guides", href: "/guides" }, { label: guide.title }]}
            />
            <p className="text-(length:--text-sm) text-(--color-ink-3) mt-12 mb-4">
              {GUIDE_CATEGORY_LABELS[guide.category] ?? guide.category}
            </p>
            <h1 className="mb-4">
              {guide.title}
            </h1>
            <p className="text-(length:--text-lead) text-(--color-ink-3) leading-[1.6] mb-12">
              {guide.description}
            </p>
          </FadeIn>

          <FadeIn delay={80}>
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: guide.contentHtml ?? "" }}
            />
          </FadeIn>

          {related.length > 0 && (
            <FadeIn delay={120}>
              <div className="mt-14 pt-8 border-t border-(--color-rule)">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                  Related guides
                </p>
                <div className="flex flex-wrap gap-2">
                  {related.map((r) => (
                    <Link
                      key={r.slug}
                      href={`/guides/${r.slug}`}
                      className="btn btn--quiet"
                    >
                      {r.title}
                    </Link>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </main>
    </>
  );
}
