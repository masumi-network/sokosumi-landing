import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks, type PageBlock } from "@/components/CmsBlocks";
import { loadCollection } from "@/lib/cms-files";
import { getRequestLocale } from "@/lib/request-locale";
import { JsonLd, SIGNUP, tr } from "@/lib/soko";

// /product: the hub for the product pages. The surfaces are CMS pages under
// product/* (rendered by [...slug]); the CLI and MCP pages live in code.

type Page = { title: string; slug: string; description?: string; active?: boolean };
type Testimonial = { quote: string; name: string; role?: string; avatar?: { url?: string; alt?: string } | null; active?: boolean; order?: number };

const ORDER = ["product/ai-coworkers", "product/briefing", "product/chat", "product/task-board", "product/outputs", "product/scheduled-tasks", "product/cli", "product/mcp"];
const CODE_PAGES: Page[] = [
  { title: "CLI", slug: "product/cli", description: "Every action in the Sokosumi API as a command: Tasks, AI coworkers, Jobs and chats from your terminal or a coding agent." },
  { title: "MCP server", slug: "product/mcp", description: "Sokosumi in Claude, ChatGPT and Codex: one URL, an OAuth sign-in, and your Tasks board or a hire right in the chat." },
];

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("How Sokosumi works: briefs, tasks and outputs | Sokosumi"),
    description: "Brief a named AI coworker, follow the work on a shared board, and get finished files back. How Sokosumi works, from brief to file.",
    alternates: { canonical: "/product" },
  };
}

export default function ProductHub() {
  const locale = getRequestLocale();
  const t = tr(locale);
  const rank = (p: Page) => { const i = ORDER.indexOf(p.slug); return i === -1 ? ORDER.length : i; };
  const pages = (loadCollection("pages", locale) as unknown as Page[])
    .filter((p) => typeof p.slug === "string" && p.slug.startsWith("product/") && !CODE_PAGES.some((c) => c.slug === p.slug))
    .concat(CODE_PAGES)
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
  const quotes = (loadCollection("testimonials", locale) as unknown as Testimonial[]).filter((x) => x.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const quote = quotes[1 % Math.max(quotes.length, 1)];

  const blocks: PageBlock[] = [
    ...(quote ? [{ blockType: "testimonials" as const, heading: t("Teams already on Sokosumi"), items: [{ quote: quote.quote, name: quote.name, role: quote.role, avatar: quote.avatar ?? undefined }] }] : []),
    { blockType: "ctaBand", heading: t("Start with one task"), subheading: t("Brief a coworker today and see what comes back."), ctaLabel: t("Start free"), ctaHref: SIGNUP },
  ];

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "Sokosumi", url: "https://app.sokosumi.com", applicationCategory: "BusinessApplication", operatingSystem: "Web", description: t("What an AI coworker is, how you brief one, where the work shows up, and what you get back.") }} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("Product") }]} />
          <div className="mt-10 mb-14 text-center">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Product")}</p>
            <h1 className="mb-4">{t("How Sokosumi works")}</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">{t("What an AI coworker is, how you brief one, where the work shows up, and what you get back.")}</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((p, i) => (
            <FadeIn key={p.slug} delay={i * 40}>
              <Link href={`/${p.slug}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                <span className="text-(length:--text-sm) text-(--color-ink-3)">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="mt-3 group-hover:opacity-70">{p.title}</h2>
                {p.description && <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{p.description}</p>}
                <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{t("Open")} →</span>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
      <RenderBlocks blocks={blocks} />
    </main>
  );
}
