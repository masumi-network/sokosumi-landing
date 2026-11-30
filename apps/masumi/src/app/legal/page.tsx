import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer } from "@summation/shared";
import { getLegalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Legal",
  description: "Terms of service, privacy policy, cookie policy, data processing agreement, acceptable use and imprint.",
  alternates: { canonical: "/legal" },
};

export default function LegalIndexPage() {
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[140px] pb-24">
        <div className="max-w-[720px] mx-auto px-4 md:px-8">
          <h1 className="text-[32px] md:text-[40px] font-normal tracking-[-0.4px] leading-[1.2] text-black mb-12">Legal</h1>
          <ul className="flex flex-col divide-y divide-black/[0.06]">
            {getLegalDocs().map((d) => (
              <li key={d.slug}>
                <Link href={`/legal/${d.slug}`} className="flex items-baseline justify-between gap-6 py-4 text-[16px] text-black hover:text-[#FA008C]">
                  <span>{d.title}</span>
                  <span className="text-[12px] text-[#999]">{d.words.toLocaleString("en-US")} words</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer product="masumi" />
    </>
  );
}
