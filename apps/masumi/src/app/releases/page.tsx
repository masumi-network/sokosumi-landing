import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAllReleases, TAG_COLORS, TAG_LABELS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Releases — What's New in Masumi",
  description:
    "The Masumi changelog: new features, improvements, and fixes across the payment network, registry, and developer tooling.",
  alternates: { canonical: "https://www.masumi.network/releases" },
  openGraph: {
    title: "Releases | Masumi",
    description:
      "The Masumi changelog: new features, improvements, and fixes.",
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};

export default async function ReleasesPage() {
  const releases = await getAllReleases();

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[51.25rem]">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Releases" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">
                Releases
              </p>
              <h1 className="mb-4">
                What&apos;s new in Masumi
              </h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[520px] mx-auto leading-[1.5]">
                Features, improvements, and fixes — newest first.
              </p>
            </div>
          </FadeIn>

          <div className="border-l border-(--color-rule) pl-8 md:pl-12">
            {releases.map((release, i) => (
              <FadeIn key={release.slug} delay={i * 60}>
                <article className="relative pb-14">
                  <span
                    className="btn btn--primary md:-left-12 w-[9px] h-[9px]"
                    aria-hidden
                  />
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <time
                      dateTime={release.date}
                      className="text-(length:--text-sm) text-(--color-ink-3)"
                    >
                      {new Date(release.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </time>
                    {release.version && (
                      <span className="btn btn--dark">
                        {release.version}
                      </span>
                    )}
                  </div>
                  <h2 className="mb-2">
                    <Link
                      href={`/releases/${release.slug}`}
                      className="hover:opacity-70 transition-colors"
                    >
                      {release.title}
                    </Link>
                  </h2>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mb-4 max-w-[600px]">
                    {release.description}
                  </p>
                  {(release.highlights ?? []).length > 0 && (
                    <ul className="space-y-2">
                      {(release.highlights ?? []).map((h, hi) => (
                        <li key={hi} className="flex items-start gap-2.5">
                          <span
                            className="text-(length:--text-xs) font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5"
                            style={{
                              backgroundColor: `${TAG_COLORS[h.tag] ?? "#666"}15`,
                              color: TAG_COLORS[h.tag] ?? "#666",
                            }}
                          >
                            {TAG_LABELS[h.tag] ?? h.tag}
                          </span>
                          <span className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
                            {h.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={`/releases/${release.slug}`}
                    className="inline-block text-(length:--text-xs) text-(--color-ink) mt-4"
                  >
                    Release notes →
                  </Link>
                </article>
              </FadeIn>
            ))}
          </div>

          {releases.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              No releases published yet — check back soon.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
