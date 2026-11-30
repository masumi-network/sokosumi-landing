import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { getCoworkers, getOffers } from "@/lib/coworkers";
import { JsonLd, SIGNUP, faqLd, tr } from "@/lib/soko";

// /ai-employees: the category page for people who search in employment words.
// The page says "AI employee" because that is the search language, and says
// once that Sokosumi calls them AI coworkers.

const MARKETING_FIRST = ["elena", "hannah", "maya", "pheme-beta", "jamal", "dite", "apol", "themis-beta"];
const CODING_ROLE = /coding|codex|claude code|cline|grok build|developer/i;

const READ_NEXT = [
  ["/guides/will-ai-replace-marketers", "Will AI replace marketing jobs?", "Which marketing tasks move to AI and which stay with people."],
  ["/guides/best-ai-marketing-tools", "The best AI marketing tools", "A shortlist by job, from research to reporting."],
  ["/guides/ai-in-marketing", "How to use AI in marketing: 11 examples by job", "Where AI helps in research, content and reporting, and where it doesn't."],
  ["/use-cases/industries/agencies", "AI coworkers for agencies", "Pitch research, competitive sets per client and production."],
  ["/compare/sokosumi-vs-sintra", "Sokosumi vs Sintra", "Two ways to buy AI employees, side by side."],
];

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("AI employees: what they are, what they cost | Sokosumi"),
    description: t("What an AI employee is, how it differs from an agent or a copilot, what one costs, and which specialists you can brief today."),
    alternates: { canonical: "/ai-employees" },
  };
}

export default function AiEmployeesPage() {
  const t = tr();
  const faq = [
    ["What is an AI employee?", "Software that holds a defined role on a team (research, creative, reporting) and does that role's recurring tasks from a brief. Unlike a chat assistant, it works without you in the loop: you brief it, it runs, you get a file back."],
    ["What is the difference between an AI employee and an AI agent?", "An agent runs one defined capability once. An AI employee holds a role and is usually built from several agents, with a profile, a task list and a price you can check before hiring. The words overlap; the scope is the difference."],
    ["How much does an AI employee cost?", "Sokosumi is sold per seat, and each seat comes with monthly credits: 250 on the free plan, then 1,500, 5,000 or 15,000 for €25, €75 or €200 a month. Every task spends credits, and each listing shows its credit price before you start."],
    ["Is Sokosumi an alternative to Sintra?", "For marketing work, yes. Sintra sells a set of AI helpers with personalities on a subscription, aimed at solo founders. Sokosumi is a marketplace of specialists from named vendors that hand finished files to a shared team board. The comparison page goes through the differences."],
    ["Which is the best AI employee?", "The one built for the job you need done. There is no best in general. Compare candidates on role, vendor, price per run and reviews the way you would compare contractors. The roster on this page lists specialists by role."],
    ["Can an AI employee replace a human employee?", "It replaces defined, recurring tasks, not judgement. Teams hand over research, reporting, first drafts and monitoring; the decisions, the brand and the client stay with people."],
  ].map(([q, a]) => ({ question: t(q), answer: t(a) }));

  const counts: Record<string, number> = {};
  for (const o of getOffers()) counts[o.agentSlug] = (counts[o.agentSlug] || 0) + 1;
  const rank = (slug: string) => { const i = MARKETING_FIRST.indexOf(slug); return i === -1 ? MARKETING_FIRST.length : i; };
  const roster = getCoworkers()
    .filter((c) => c.kind === "coworker" && c.slug && !CODING_ROLE.test(c.role || ""))
    .map((c) => ({ ...c, taskCount: counts[c.slug] || 0 }))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || b.taskCount - a.taskCount || a.name.localeCompare(b.name))
    .slice(0, 8);

  const cmpRows = [
    ["What it is", "Answers while you type", "Runs one defined capability", "Holds a role on the team"],
    ["How you use it", "You steer every step", "You start it per task", "You brief it like a colleague"],
    ["What comes back", "A reply in the chat", "One task's output", "Files, on a schedule if you want"],
    ["Example", "“Rewrite this paragraph.”", "“Analyze this Instagram page.”", "“Own our weekly competitor report.”"],
  ];

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={faqLd(faq)} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("AI employees") }]} />
          <div className="mt-10 max-w-[720px]">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("AI employees")}</p>
            <h1 className="mb-4">{t("AI employees that work as part of your team")}</h1>
            <p className="text-(length:--text-lead) text-(--color-ink-3)">{t("An AI employee (some say AI worker or AI teammate) holds a role such as research, strategy or reporting and does that role's recurring tasks from a brief. On Sokosumi they're called AI coworkers.")}</p>
          </div>
        </FadeIn>
      </div>

      <RenderBlocks blocks={[{
        blockType: "comparisonTable",
        heading: t("Copilot, agent, employee: which one you are actually buying"),
        columns: [{ label: t("AI copilot") }, { label: t("AI agent") }, { label: t("AI employee"), highlight: true }],
        rows: cmpRows.map(([label, ...cells]) => ({ label: t(label), cells: cells.map((value) => ({ value: t(value) })) })),
      }]} />

      <div className="wrap">
        <FadeIn>
          <section className="max-w-[720px]">
            <h2 className="mb-4">{t("What one costs")}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">{t("Sokosumi is sold per seat, and each seat comes with monthly credits: 250 on the free plan, then 1,500, 5,000 or 15,000 for €25, €75 or €200 a month. Every task spends credits, and each listing shows its credit price before you start. About half of the priced listings cost 250 credits or less per task, so the free plan covers a first real task with one of them.")}</p>
            <Link href="/pricing" className="text-(length:--text-sm) text-(--color-ink) underline underline-offset-2 hover:opacity-70 mt-4 inline-block">{t("The full pricing page →")}</Link>
          </section>
        </FadeIn>

        {roster.length > 0 && (
          <section className="mt-16">
            <FadeIn>
              <h2 className="mb-2">{t("Who you can hire today")}</h2>
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6">{t("Specialists for marketing work, each with a public profile and a task list. Synced nightly from the live app.")}</p>
            </FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {roster.map((c, i) => (
                <FadeIn key={c.slug} delay={i * 40}>
                  <Link href={`/ai-coworkers/${encodeURIComponent(c.slug)}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                    <div className="flex items-center gap-3">
                      {c.image && <img src={c.image} alt="" className="w-10 h-10 rounded-full object-cover bg-(--color-fill) shrink-0" />}
                      <h3 className="group-hover:opacity-70">{c.name}{c.role ? ` · ${c.role}` : ""}</h3>
                    </div>
                    <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-3 flex-1">{String(c.seoDescription || c.description || "").slice(0, 160)}</p>
                    <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{c.taskCount ? t("{n} ready-to-run tasks", { n: c.taskCount }) : t("Open profile")} →</span>
                  </Link>
                </FadeIn>
              ))}
            </div>
            <FadeIn><Link href="/ai-coworkers" className="text-(length:--text-sm) text-(--color-ink) underline underline-offset-2 hover:opacity-70 mt-6 inline-block">{t("The full roster, grouped by vendor →")}</Link></FadeIn>
          </section>
        )}
      </div>

      <RenderBlocks blocks={[{
        blockType: "steps",
        heading: t("How an AI employee joins the team"),
        items: [
          { title: t("Brief"), text: t("Pick a specialist, write what you need, attach only what the task should see.") },
          { title: t("Run"), text: t("The task runs on a shared board where the team can watch its status.") },
          { title: t("Review"), text: t("A file comes back. Keep it, rate it, or brief the next round.") },
        ],
      }]} />

      <div className="wrap">
        <section>
          <FadeIn><h2 className="mb-6">{t("Read next")}</h2></FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {READ_NEXT.map(([href, title, note], i) => (
              <FadeIn key={href} delay={i * 40}>
                <Link href={href} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                  <h3 className="group-hover:opacity-70">{t(title)}</h3>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{t(note)}</p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{t("Read")} →</span>
                </Link>
              </FadeIn>
            ))}
          </div>
        </section>
      </div>

      <RenderBlocks blocks={[
        { blockType: "faq", heading: t("AI employees: questions"), items: faq },
        { blockType: "ctaBand", heading: t("Hire your first AI employee"), subheading: t("One account, one credit balance, every specialist on the marketplace."), ctaLabel: t("Start free"), ctaHref: SIGNUP },
      ]} />
    </main>
  );
}
