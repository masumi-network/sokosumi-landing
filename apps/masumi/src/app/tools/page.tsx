import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Free tools",
  description: "Free tools for marketing and design work, no sign-up: DESIGN.md and SEO.md generators, Open Graph and llms.txt checkers, a meta tag generator, marketing calculators and a LinkedIn formatter.",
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
  {
    href: "/tools/seo-md",
    name: "SEO.md generator",
    text: "Turn any website into an AI-readable SEO specification.",
    tag: "Free · no sign-up",
  },
  {
    href: "/tools/og-checker",
    name: "Open Graph checker",
    text: "See how any link will look on Facebook, X, LinkedIn, WhatsApp, Slack and Discord.",
    tag: "Free · no sign-up",
  },
  {
    href: "/tools/llms-txt",
    name: "llms.txt checker",
    text: "Validate your llms.txt and find the links inside it that no longer resolve.",
    tag: "Free · no sign-up",
  },
  {
    href: "/tools/meta-description-generator",
    name: "Meta tag generator",
    text: "Titles and descriptions written from your page, measured in pixels.",
    tag: "Free · no sign-up",
  },
  {
    href: "/tools/calculators",
    name: "Marketing calculators",
    text: "CPM, ROAS, CTR, CPC, CPA, LTV, CAC and engagement rate, with formulas and worked examples.",
    tag: "Free · no sign-up",
  },
  {
    href: "/tools/linkedin-formatter",
    name: "LinkedIn text formatter",
    text: "Bold, italics and bullets for LinkedIn posts, with the “see more” fold preview.",
    tag: "Free · no sign-up",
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
