import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import Generator from "./Generator";
import { AppJsonLd, ToolCta, ToolFaq, ToolIntro, ToolSection } from "../ui";

const PATH = "/tools/meta-description-generator";

export const metadata: Metadata = {
  title: "Free Meta Description Generator (with titles & SERP preview)",
  description: "Generate meta titles and descriptions from a URL or a topic. You get three options each, checked against Google's pixel limits, with a live SERP preview.",
  alternates: { canonical: PATH },
};

const FAQ = [
  { q: "How long should a meta title be?", a: "Google truncates titles by pixel width, not characters: roughly 580 pixels, which is usually 50 to 60 characters. This generator measures both and marks anything that would be cut. Shorter is fine; a title that gets cut mid-claim is not." },
  { q: "How long should a meta description be?", a: "About 120 to 155 characters. Google rewrites descriptions it does not like, and cuts the rest around 990 pixels on desktop. A description that states what the page offers, with one concrete fact, gets kept and clicked more often than a vague one." },
  { q: "Does the meta description affect rankings?", a: "Not directly, and Google has said so for years. It affects clicks: the description is your ad copy on the results page, and a better one raises click-through rate on the position you already have." },
  { q: "Why does Google show a different title than the one I set?", a: "Google rewrites titles it considers too long, keyword-stuffed, boilerplate, or mismatched with the query. Titles that describe the page plainly and match the H1 mostly get kept. That is why this tool gives you plain options rather than clever ones." },
];

const STEPS = [
  ["It reads the page", "Title, headings and body text are fetched server-side, so the tags describe what is really there, with no invented claims."],
  ["Three angles each", "What it is, what you get, who it is for. Three honest options beat one clever one, because Google rewrites titles it distrusts."],
  ["Pixels, not just characters", "Google cuts titles near 580px and descriptions near 990px. Every option is measured, and anything that would be cut is flagged."],
];

export default function Page() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={PATH} name="Sokosumi Meta Title & Description Generator" description="A free meta description and meta title generator: reads your page, writes three options each, measures them in pixels, and previews the Google result. No sign-up." />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "Meta tag generator" }]} title="Meta Title & Description Generator" lede="Point it at a page and it writes tags that match what is actually on it: three titles and three descriptions, each measured against Google's real pixel limits. No page yet? Describe it instead." />
        <FadeIn><Generator /></FadeIn>

        <ToolSection heading="Written from the page, measured like Google measures.">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0">
            {STEPS.map(([t, d], i) => <li key={t} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6"><span className="text-(length:--text-xs) text-(--color-ink-3)">0{i + 1}</span><h3 className="mt-2 mb-2">{t}</h3><p>{d}</p></li>)}
          </ol>
        </ToolSection>

        <ToolFaq items={FAQ} path={PATH} />
        <ToolCta heading="Meta tags for one page, or for all of them." subheading="Sokosumi's AI coworkers rewrite metadata across a whole site and check it with the SEO.md tool." />
      </div>
    </main>
  );
}
