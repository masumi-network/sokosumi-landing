import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer, FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Free tools",
  description: "Free tools for teams that build with AI: the DESIGN.md generator turns any website into a design system file your coding agents can read.",
  alternates: { canonical: "/tools" },
};

const TOOLS = [
  {
    href: "/tools/design-md",
    name: "DESIGN.md generator",
    text: "Paste a URL, get the site's colors, typography and component guidance as one Markdown file for Claude Code, Codex, Cursor and friends.",
    tag: "Most used",
  },
  {
    href: "/tools/design-md/gallery",
    name: "DESIGN.md gallery",
    text: "Every site the generator has analysed, one page per brand, ready to copy or download.",
    tag: "Archive",
  },
];

export default function ToolsPage() {
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Tools" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-[11px] text-[#999] uppercase tracking-[0.18em] font-mono mb-3">Free tools</p>
              <h1 className="text-[40px] md:text-[56px] font-normal tracking-[-1px] leading-[1.15] text-black mb-4">Tools we built for ourselves</h1>
              <p className="text-[16px] md:text-[18px] text-[#5b5b5b] max-w-[560px] mx-auto leading-[1.5]">No account needed. Use them as often as you like.</p>
            </div>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-[900px] mx-auto">
            {TOOLS.map((t, i) => (
              <FadeIn key={t.href} delay={i * 40}>
                <Link href={t.href} className="bg-white border border-black/[0.04] p-6 flex flex-col hover:border-black/10 transition-colors h-full group">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#999] font-mono">{t.tag}</span>
                  <h2 className="text-[20px] font-medium text-black mt-3 group-hover:text-black/80">{t.name}</h2>
                  <p className="text-[14px] text-[#666] leading-[1.55] mt-2 flex-1">{t.text}</p>
                  <span className="text-[12px] text-[#FA008C] mt-4">Open →</span>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </main>
      <Footer product="masumi" />
    </>
  );
}
