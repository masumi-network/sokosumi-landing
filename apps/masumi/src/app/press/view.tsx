import type { Metadata } from "next";
import { type Locale, alternatesFor } from "@/lib/i18n";
import { st as siteCopy } from "@/lib/site-copy";

// The explorer database is gone; the press kit shows the last published figure.
function liveTxCount(): string {
  return "22,000";
}

export function buildMetadata(locale: Locale): Metadata {
  const st = siteCopy(locale);
  return {
  alternates: alternatesFor(locale, "/press"),
  title: st("PRESS1"),
  description: st("PRESS12"),
  openGraph: {
    title: st("PRESS13"),
    description: st("PRESS14"),
    images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
  },
};
}

export function PressPageView({ locale }: { locale: Locale }) {
  const st = siteCopy(locale);
  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <h1 className="mb-6">
            {st("PRESS1")}
          </h1>
          <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] mb-16">
            {st("PRESS2")}
          </p>

          <div className="flex flex-col gap-16">
            {/* About */}
            <section>
              <h2 className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                {st("PRESS3")}
              </h2>
              <div className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] flex flex-col gap-4">
                <p>
                  {st("PRESS4")}
                </p>
                <p>
                  {st("PRESS5")}
                </p>
                <p>
                  {st("FRAG_PRESS_A")} {liveTxCount()} {st("FRAG_PRESS_B")}
                </p>
              </div>
            </section>

            {/* Brand Assets */}
            <section>
              <h2 className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                {st("PRESS6")}
              </h2>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] mb-6">
                {st("PRESS7")}
              </p>
              <a
                href="https://drive.google.com/drive/u/1/folders/1WbjV0HBr9ztn1C5Zyc7_xeuya3az3FEY"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--dark inline-flex items-center gap-2.5"
              >
                {st("PRESS8")}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                  <path d="M5.5 2.5H3.5C2.94772 2.5 2.5 2.94772 2.5 3.5V10.5C2.5 11.0523 2.94772 11.5 3.5 11.5H10.5C11.0523 11.5 11.5 11.0523 11.5 10.5V8.5M8.5 2.5H11.5V5.5M11.5 2.5L6.5 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </section>

            {/* Contact */}
            <section>
              <h2 className="text-(length:--text-sm) text-(--color-ink-3) mb-4">
                {st("PRESS9")}
              </h2>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] mb-4">
                {st("PRESS10")}
              </p>
              <a
                href="mailto:info@masumi.network"
                className="inline-flex items-center gap-2 text-(length:--text-sm) text-(--color-ink) hover:opacity-70 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
                  <rect x="1.5" y="3.5" width="13" height="9" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M1.5 4.5L8 9L14.5 4.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {st("PRESS11")}
              </a>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
