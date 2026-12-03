import type { Metadata } from "next";
import { type Locale, alternatesFor } from "@/lib/i18n";
import { st as siteCopy } from "@/lib/site-copy";
import { Suspense } from "react";
import { Header, Footer, FadeIn } from "@summation/shared";
import ExplorerCharts from "@/components/ExplorerCharts";
import ExplorerTransactions from "@/components/ExplorerTransactions";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import VolumeTide from "@/components/VolumeTide";
import NetworkToggle from "@/components/NetworkToggle";
import GitHubCommitFeed from "@/components/GitHubCommitFeed";
import ExplorerNotice from "@/components/ExplorerNotice";

export function buildMetadata(locale: Locale): Metadata {
  const st = siteCopy(locale);
  return {
  alternates: alternatesFor(locale, "/explorer"),
  title: st("EXPL1"),
  description:
    st("EXPL4"),
  openGraph: {
    title: st("EXPL5"),
    description:
      st("EXPL6"),
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};
}

export function ExplorerPageView({ locale }: { locale: Locale }) {
  const st = siteCopy(locale);
  return (
    <>
      <Header product="masumi" locale={locale} />
      <main className="pt-[140px] pb-24">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <ExplorerNotice locale={locale} />
          <FadeIn>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-[32px] md:text-[48px] font-normal tracking-[-0.5px] leading-[1.15] text-black">
                  {st("EXPL1")}
                </h1>
                <p className="mt-3 text-[16px] text-[#919191] leading-[1.5] max-w-[480px]">
                  {st("EXPL2")}
                </p>
              </div>
              <Suspense fallback={null}>
                <NetworkToggle />
              </Suspense>
            </div>
          </FadeIn>

          <FadeIn delay={50}>
            <div className="mt-8">
              <a
                href="https://dune.com/masumi/masumi?utm_source=share&utm_medium=copy&utm_campaign=dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-5 px-4 py-3 border border-black/[0.04] bg-white hover:border-black/10 transition-colors group"
              >
                <img
                  src="/images/dune-logo.svg"
                  alt={st("EXPL7")}
                  className="h-14 w-auto shrink-0"
                />
                <span className="text-[17px] font-medium text-gray-700 group-hover:text-black transition-colors">
                  {st("EXPL3")}
                </span>
                <svg
                  className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </FadeIn>

          <Suspense fallback={null}>
            <FadeIn delay={100}>
              <div className="mt-10">
                <ExplorerCharts />
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="mt-10">
                <ExplorerTransactions />
              </div>
            </FadeIn>

            <FadeIn delay={300}>
              <div className="mt-10">
                <VolumeTide />
              </div>
            </FadeIn>

            <FadeIn delay={400}>
              <div className="mt-10 relative">
                <ActivityHeatmap />
              </div>
            </FadeIn>

            <FadeIn delay={500}>
              <div className="mt-16">
                <GitHubCommitFeed />
              </div>
            </FadeIn>
          </Suspense>
        </div>
      </main>
      <Footer product="masumi" locale={locale} />
    </>
  );
}
