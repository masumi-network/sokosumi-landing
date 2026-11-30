import type { Metadata } from "next";
import Link from "next/link";
import { getLegalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Legal",
  description: "Terms of service, privacy policy, cookie policy, data processing agreement, acceptable use and imprint.",
  alternates: { canonical: "/legal" },
};

export default function LegalIndexPage() {
  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <h1 className="mb-12">Legal</h1>
          <ul className="flex flex-col divide-y divide-(--color-rule)">
            {getLegalDocs().map((d) => (
              <li key={d.slug}>
                <Link href={`/legal/${d.slug}`} className="flex items-baseline justify-between gap-6 py-4 text-(length:--text-sm) text-(--color-ink) hover:opacity-70">
                  <span>{d.title}</span>
                  <span className="text-(length:--text-xs) text-(--color-ink-3)">{d.words.toLocaleString("en-US")} words</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
