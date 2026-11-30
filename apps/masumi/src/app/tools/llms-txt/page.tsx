import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import Checker from "./Checker";
import { CopyButton } from "../Checks";
import { AppJsonLd, ToolCta, ToolFaq, ToolIntro, ToolSection, linkCls } from "../ui";

const PATH = "/tools/llms-txt";

export const metadata: Metadata = {
  title: "llms.txt checker: validate your llms.txt file free",
  description: "Free llms.txt checker. Paste a domain to see whether its /llms.txt exists, follows the llmstxt.org format and links to pages that resolve.",
  alternates: { canonical: PATH },
};

const FORMAT = [
  ["H1", "# Project name", "Required", "The only required part of the file. Names whose docs these are."],
  ["Summary", "> One or two sentences", "Optional", "A blockquote carrying what a reader needs to make sense of the rest."],
  ["Detail", "Any markdown except headings", "Optional", "Paragraphs and lists. No headings: the next heading starts a section."],
  ["Sections", "## Section name", "Optional", "H2 only. Each one holds a file list and nothing deeper."],
  ["Links", "- [Name](https://url): notes", "Per section", "A markdown list. The link is required; the note after the colon is not."],
  ["Optional", "## Optional", "Convention", "A section by this name marks links an agent may skip for a shorter context."],
];

const FAQ = [
  { q: "What is llms.txt?", a: "A markdown file at the root of your site (/llms.txt) that tells a language model which of your pages are worth reading and what each one covers. It exists because an LLM landing on your docs has to guess what matters; the file is you answering that directly, in a format small enough to sit in a context window." },
  { q: "What does this llms.txt checker look at?", a: "It fetches your /llms.txt and checks it against the format at llmstxt.org. Is the H1 there, and the summary? Are the sections and links shaped correctly? Is the file small enough to be useful? Then it follows every link to see if it resolves. That is the part nothing else in your stack tests." },
  { q: "Does llms.txt help my SEO?", a: "Not directly. No search engine has said it uses the file as a ranking signal, and Google has said publicly that it does not. What it does is give assistants that fetch your site a curated route through it instead of a guess. Treat it as documentation for machines, not as a ranking tactic." },
  { q: "Where does the file go?", a: "At the root: https://example.com/llms.txt. Serve it as text/plain or text/markdown. The common failure is a catch-all route returning your app's HTML shell instead of the file. This checker flags that, because it looks fine in a browser." },
  { q: "What is llms-full.txt?", a: "The companion file. Where llms.txt is an index of links, llms-full.txt carries the expanded content inline so a reader can take everything in one fetch. It is optional, and this checker tells you whether you have one." },
  { q: "How many links should it have?", a: "As many as are genuinely worth reading, and no more. The file is supposed to fit in a context window alongside whatever else the agent is holding. Past a dozen or so links, add an \"Optional\" section and move the secondary ones there, which is the format's own way of saying what can be skipped." },
];

const STARTER = `# Your Project

> One or two sentences on what this is and who it is for. A reader
> uses this to decide whether the rest is worth fetching.

Anything else worth knowing before the links: how the docs are
organised, what is out of date, what to read first.

## Docs

- [Quickstart](https://example.com/docs/quickstart): The 10-minute path
- [API reference](https://example.com/docs/api): Every endpoint and field
- [Guides](https://example.com/docs/guides): Task-shaped walkthroughs

## Optional

- [Changelog](https://example.com/changelog): Release history
- [Blog](https://example.com/blog): Background and announcements`;

export default function Page() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={PATH} name="Sokosumi llms.txt Checker" category="DeveloperApplication" description="A free llms.txt checker that fetches any site's /llms.txt, validates it against the llmstxt.org format, and tests whether the links inside it resolve." />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "llms.txt checker" }]} eyebrow="Free · no sign-up" title="llms.txt checker" lede="Paste a domain. We fetch its /llms.txt, check it against the format, and follow the links inside it, because a file full of 404s is the one failure nothing else in your stack will ever tell you about." />
        <FadeIn><Checker /></FadeIn>

        <ToolSection heading="The llms.txt format">
          <p>Six parts, in this order. Only the first is required. Everything the checker reports is measured against this.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-(length:--text-xs) md:text-(length:--text-sm) border-t border-(--color-rule) min-w-[560px]">
              <thead><tr className="border-b border-(--color-rule) text-(--color-ink)">{["Part", "Syntax", "Status", "What it does"].map((h) => <th key={h} scope="col" className="py-3 pr-4">{h}</th>)}</tr></thead>
              <tbody>{FORMAT.map((r) => <tr key={r[0]} className="border-b border-(--color-rule) align-top"><th scope="row" className="py-3 pr-4 text-(--color-ink)">{r[0]}</th><td className="py-3 pr-4"><code>{r[1]}</code></td><td className="py-3 pr-4">{r[2]}</td><td className="py-3">{r[3]}</td></tr>)}</tbody>
            </table>
          </div>
          <p>The full specification lives at <a href="https://llmstxt.org/" rel="noopener noreferrer" className={linkCls}>llmstxt.org</a>.</p>
        </ToolSection>

        <ToolSection heading="A starter file">
          <p>Valid as it stands. Swap the URLs, put it at the root of your domain, serve it as <code>text/plain</code>.</p>
          <div className="relative bg-(--color-fill) rounded-(--radius-md) p-4">
            <div className="absolute right-3 top-3"><CopyButton text={STARTER} /></div>
            <pre className="text-(length:--text-xs) text-(--color-ink) whitespace-pre-wrap break-words leading-[1.6] pr-20">{STARTER}</pre>
          </div>
        </ToolSection>

        <ToolFaq items={FAQ} path={PATH} />
        <ToolCta heading="The file is for machines. The work still isn't." subheading="Sokosumi's AI coworkers turn a brief into a finished file: the launch copy, the social set, the landing page." label="Sign up free" />
      </div>
    </main>
  );
}
