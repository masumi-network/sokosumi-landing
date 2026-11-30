import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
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
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs items={[{ label: "Tools" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">Free tools</p>
              <h1 className="mb-4">Tools we built for ourselves</h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">No account needed. Use them as often as you like.</p>
            </div>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-[900px] mx-auto">
            {TOOLS.map((t, i) => (
              <FadeIn key={t.href} delay={i * 40}>
                <Link href={t.href} className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)">
                  <span className="text-(length:--text-sm) text-(--color-ink-3)">{t.tag}</span>
                  <h2 className="mt-3 group-hover:opacity-70">{t.name}</h2>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{t.text}</p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Open →</span>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
