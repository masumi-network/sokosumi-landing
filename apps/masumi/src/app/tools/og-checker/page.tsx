import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import Checker from "./Checker";
import { AppJsonLd, ToolCta, ToolFaq, ToolIntro, ToolSection } from "../ui";

const PATH = "/tools/og-checker";

export const metadata: Metadata = {
  title: "Open Graph checker: free OG image and preview test",
  description: "Free Open Graph checker. Paste a URL to preview it on Facebook, X, LinkedIn, WhatsApp, Slack and Discord, with every og: and twitter:card problem listed.",
  alternates: { canonical: PATH },
};

const SPECS = [
  ["Facebook", "1200×630 · max 8 MB · under 600px wide drops to a thumbnail", "~88 desktop, ~66 mobile", "~200 desktop, ~110 mobile", "og:, then <title> and meta description"],
  ["X (Twitter)", "1200×628 · max 5 MB", "not shown", "not shown", "twitter:, then og:"],
  ["LinkedIn", "1200×627 · max 5 MB · under 401px wide drops to a thumbnail", "~119, 2 lines shown", "shown under the title", "og: only, ignores twitter:"],
  ["WhatsApp", "min 300×200 · under ~600 KB for the big card", "~65", "~150", "og:"],
  ["Slack", "any, sits under the text at 360px", "full title", "~3 lines", "og:, plus og:site_name as the eyebrow"],
  ["Discord", "1200×630 · max 8 MB", "256", "350, about 4 lines", "og:, plus theme-color"],
];

const FAQ = [
  { q: "What does an Open Graph tester check?", a: "It fetches your page the way a social crawler does, reads the og: and twitter: tags out of the HTML, and draws the card each platform builds from them. Browsers hide these mistakes: a relative og:image path, a 400px image or a description that dies mid-word all look fine until someone shares the link." },
  { q: "Is there still a Twitter card validator?", a: "Not a working one. Twitter dropped the Card Validator's visual preview in August 2022 and the tool itself stopped working at some point after, which is how most people end up here. This reads twitter:card, twitter:title, twitter:description and twitter:image, applies X's fallback to your og: tags where those are missing, and draws both the wide and the small card. Only twitter:card is worth setting on most pages; the rest can fall back to og:." },
  { q: "Can this replace the Facebook Sharing Debugger?", a: "For reading your tags, yes, across five more platforms in one pass. It can't clear Facebook's cache, though. Fix the tags here, then run the URL through Facebook's debugger once and press Scrape Again." },
  { q: "Why does LinkedIn still show my old preview?", a: "LinkedIn caches a URL's preview and nothing you change on the page clears it. Confirm the tags here, then paste the URL into LinkedIn's Post Inspector to force a re-crawl. Posts already published keep the old card." },
  { q: "What size should an og:image be?", a: "1200×630, which is 1.91:1, PNG or JPEG over https, and under 1 MB. Facebook drops to a small square thumbnail below 600px wide and LinkedIn below 401px; below 200px on a side Facebook refuses the image outright. File-size ceilings differ, so keep it under 5 MB if one image has to work everywhere." },
  { q: "Why is my link preview missing its image?", a: "Usually og:image is a relative path rather than a full https:// URL. After that: the image sits behind auth or a bot filter, it's an SVG, or the platform cached an older version of the page. The report above says which." },
];

const SNIPPET = `<!-- Covers every platform in the table -->
<title>Your page title, under 60 characters</title>
<meta name="description" content="What this page is, in about 150 characters.">

<meta property="og:type" content="website">
<meta property="og:site_name" content="Your Brand">
<meta property="og:title" content="Your headline, under 60 characters">
<meta property="og:description" content="One or two sentences, 50-200 characters.">
<meta property="og:image" content="https://example.com/og.png">
<meta property="og:image:alt" content="What the image shows.">
<meta property="og:url" content="https://example.com/page">

<meta name="twitter:card" content="summary_large_image">`;

export default function Page() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={PATH} name="Sokosumi Open Graph Checker" category="DeveloperApplication" description="A free Open Graph checker that previews how any URL will look when shared on Facebook, X, LinkedIn, WhatsApp, Slack and Discord, and reports every og: and twitter: meta tag problem." />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "Open Graph checker" }]} eyebrow="Free · no sign-up" title="Open Graph checker" lede="Paste a URL and see the card Facebook, X, LinkedIn, WhatsApp, Slack and Discord will each build from your tags, plus every og: and twitter: problem worth fixing." />
        <FadeIn><Checker /></FadeIn>

        <ToolSection heading="OG image size and text limits by platform">
          <p>One image at 1200×630, PNG or JPEG, under 1 MB over https satisfies every row below.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-(length:--text-xs) md:text-(length:--text-sm) border-t border-(--color-rule) min-w-[640px]">
              <thead><tr className="border-b border-(--color-rule) text-(--color-ink)">{["Platform", "og:image", "Title", "Description", "Reads"].map((h) => <th key={h} scope="col" className="py-3 pr-4">{h}</th>)}</tr></thead>
              <tbody>{SPECS.map((r) => <tr key={r[0]} className="border-b border-(--color-rule) align-top">{r.map((c, i) => <td key={i} className={`py-3 pr-4 ${i === 0 ? "text-(--color-ink)" : ""}`}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </ToolSection>

        <ToolSection heading="The tags worth having">
          <p>Open Graph has dozens of properties. Almost nobody needs more than these.</p>
          <pre className="bg-(--color-fill) rounded-(--radius-md) p-4 text-(length:--text-xs) text-(--color-ink) overflow-x-auto leading-[1.6]">{SNIPPET}</pre>
        </ToolSection>

        <ToolFaq items={FAQ} path={PATH} />
        <ToolCta heading="The card is fixed. Someone still has to write the next one." subheading="Sokosumi's AI coworkers turn a brief into a finished file: the launch copy, the social set, the landing page." label="Sign up free" />
      </div>
    </main>
  );
}
