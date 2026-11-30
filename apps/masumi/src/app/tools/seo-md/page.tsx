import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import Generator from "./Generator";
import { AppJsonLd, ToolFaq, ToolIntro, ToolSection } from "../ui";

const PATH = "/tools/seo-md";

export const metadata: Metadata = {
  title: "Free SEO.md generator for AI agents",
  description: "Generate an SEO.md from any URL: title, meta description, canonical, Open Graph, structured data, headings and a scored checklist for AI coding agents.",
  alternates: { canonical: PATH },
};

const FAQ = [
  { q: "What is an SEO.md file?", a: "SEO.md is a plain-text SEO specification for AI agents and developers. It captures a page's real search signals (title, meta description, canonical, Open Graph, structured data, heading structure, keywords, brand entities, navigation and indexing rules) plus SEO, content, brand-clarity and AI-readiness scores and prioritized fixes, in one file you can drop into a repo." },
  { q: "How does the SEO.md generator work?", a: "Paste a public URL. The generator fetches the page and its robots.txt on the server, parses the on-page SEO signals directly from the HTML, scores them against best-practice rules, and produces a structured SEO.md you can review, edit, copy, or download. No sign-up, no browser extension, no API key." },
  { q: "Which AI agents can use SEO.md?", a: "Any coding or content agent that reads repository files: Claude Code, Cursor, Codex, Copilot, Gemini CLI. Commit SEO.md to your project and tell your agent to follow it when writing metadata, titles, or on-page copy, so its output matches your actual SEO state." },
  { q: "Is the analysis accurate?", a: "The generator reports exactly what the page's HTML contains at fetch time. It does not guess or invent values. It reads the raw markup, so client-side-rendered content that only appears after JavaScript runs may not be counted. The score is a deterministic rule-based check, not a Google ranking prediction." },
];

const STEPS = [
  ["Paste a URL", "The page and its robots.txt are fetched server-side and parsed straight from the HTML."],
  ["Get the report", "Title, meta, Open Graph, headings, keywords, important pages, brand entities, navigation and discoverability, with SEO, content, brand and AI-readiness scores."],
  ["Edit and download", "Drop SEO.md in your repo. Claude Code, Cursor, Codex and Copilot follow it when writing metadata and copy."],
];

export default function Page() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={PATH} name="Sokosumi SEO.md Generator" category="DeveloperApplication" description="A free web tool that generates an SEO.md specification from a public website URL (title, meta, Open Graph, structured data, headings and a scored checklist) for use with AI agents." />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "SEO.md generator" }]} title="SEO.md Generator" />
        <FadeIn><Generator /></FadeIn>

        <ToolSection heading="One file that tells your AI agents the real SEO state.">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0">
            {STEPS.map(([t, d], i) => <li key={t} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6"><span className="text-(length:--text-xs) text-(--color-ink-3)">0{i + 1}</span><h3 className="mt-2 mb-2">{t}</h3><p>{d}</p></li>)}
          </ol>
        </ToolSection>

        <ToolFaq items={FAQ} path={PATH} />
      </div>
    </main>
  );
}
