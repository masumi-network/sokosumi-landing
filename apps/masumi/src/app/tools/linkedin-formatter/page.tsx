import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import Formatter from "./Formatter";
import { AppJsonLd, ToolCta, ToolFaq, ToolIntro, ToolSection } from "../ui";

const PATH = "/tools/linkedin-formatter";

export const metadata: Metadata = {
  title: "LinkedIn Text Formatter: bold, italics & post preview",
  description: "Free LinkedIn text formatter: make text bold or italic, add bullets, preview the “…see more” fold and count characters against the 3,000 limit. Works for posts, comments and your headline. No sign-up.",
  alternates: { canonical: PATH },
};

const FAQ = [
  { q: "How does bold text work on LinkedIn?", a: "LinkedIn has no bold button for posts, so formatters swap normal letters for Unicode characters that look bold: 𝗹𝗶𝗸𝗲 𝘁𝗵𝗶𝘀. They are different characters, not styling, which is why they survive pasting into LinkedIn, X, WhatsApp or anywhere else text goes." },
  { q: "Does formatted text hurt reach or accessibility?", a: "Screen readers often spell Unicode-formatted words letter by letter or skip them, and search inside LinkedIn may not match them. Use bold for a few words of emphasis, not whole paragraphs, and never for names people might search for." },
  { q: "How long can a LinkedIn post be?", a: "3,000 characters. Readers see roughly the first 210 characters on desktop (about 140 on mobile) before the “…see more” fold, so the first sentence decides whether the rest gets read. The counter and preview above track both." },
  { q: "Why do my line breaks disappear on LinkedIn?", a: "LinkedIn keeps single line breaks but collapses runs of blank lines. Write with one empty line between paragraphs and check the preview: what you see there is what the feed shows." },
];

const LIMITS = [
  ["Post", "3,000 characters"],
  ["Comment", "1,250 characters"],
  ["Headline", "220 characters"],
  ["About section", "2,600 characters"],
  ["Visible before “…see more”", "~210 desktop · ~140 mobile"],
];

export default function Page() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={PATH} name="Sokosumi LinkedIn Text Formatter" description="A free LinkedIn text formatter: bold and italic Unicode text, bullet points, a live post preview with the “see more” fold, and a character counter against the 3,000 limit." />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "LinkedIn text formatter" }]} title="LinkedIn Text Formatter" lede="Select text, make it bold or italic, and see the post the way the feed shows it, fold included. Then copy and paste into LinkedIn." />
        <FadeIn><Formatter /></FadeIn>

        <ToolSection heading="LinkedIn character limits">
          <table className="w-full text-left border-t border-(--color-rule)">
            <thead><tr className="border-b border-(--color-rule)"><th className="py-3 pr-4 text-(--color-ink)">Field</th><th className="py-3 text-(--color-ink)">Limit</th></tr></thead>
            <tbody>
              {LIMITS.map(([f, l]) => <tr key={f} className="border-b border-(--color-rule)"><td className="py-3 pr-4">{f}</td><td className="py-3">{l}</td></tr>)}
            </tbody>
          </table>
          <p>The formatter counts against the 3,000-character post limit and marks the fold in the preview.</p>
        </ToolSection>

        <ToolFaq items={FAQ} path={PATH} />
        <ToolCta heading="Formatting is the easy part." subheading="Sokosumi's AI coworkers draft the LinkedIn posts. You make the final call." />
      </div>
    </main>
  );
}
