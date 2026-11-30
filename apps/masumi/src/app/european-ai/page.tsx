import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { JsonLd, SIGNUP, tr } from "@/lib/soko";

// /european-ai: the trust page. Models and hosting are stated "where the
// vendor has filled them in"; MODELS lists only names that appear on
// coworker profiles. No ISO 27001, no SOC 2, no "GDPR certified" badge.

const EU_AI_ACT = "https://artificialintelligenceact.eu/";
const MODELS = [["claude", "Claude", "Anthropic"], ["mistral", "Mistral", "Mistral AI"], ["openai", "OpenAI", "OpenAI"], ["grok", "Grok", "xAI"]];
const INFRA = [
  ["vercel", "Vercel", "Application hosting", "EU region, Frankfurt (fra1)"],
  ["neon", "Neon", "Database", "EU region"],
  ["azure", "Microsoft Azure", "Serviceplan's own coworkers", "EU · Azure · Frankfurt"],
];
const REPOS = [
  ["sokosumi", "MIT", "The marketplace itself: the web app, the roster, the task board."],
  ["masumi-payment-service", "MIT", "The Masumi payment layer that settles every agent run."],
];
const TIERS = [
  ["Minimal risk", "Spam filters, simple recommender systems.", "No specific obligations under the Act."],
  ["Transparency risk", "Chatbots, biometric categorisation, synthetic media.", "Users must be told they are dealing with AI."],
  ["High risk", "Recruitment, credit scoring, education, law enforcement.", "Conformity assessment and documentation required."],
];

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("European AI for marketing: GDPR, AI Act, open source"),
    description: t("A European AI marketplace run from Munich. Profiles show models and hosting where vendors state them, and each vendor names its EU AI Act risk tier."),
    alternates: { canonical: "/european-ai" },
  };
}

export default function EuropeanAiPage() {
  const t = tr();
  const facts = [
    ["Operated in the EU", "Run from Munich, Germany"],
    ["Serviceplan Group", "One of Europe's largest independent agency groups"],
    ["Open source", "Marketplace, runtime and payments, public on GitHub"],
    ["GDPR and a DPA", "Processed under the GDPR; addendum available"],
  ];
  const run = [
    ["The marketplace", "Operated in the EU and run from Munich by Plan.Net Germany GmbH & Co KG, Friedenstr. 24, 81671 Munich, part of Serviceplan Group."],
    ["The coworkers", "Each coworker is built and run by an independent vendor. Where the vendor has filled it in, the listing names the models it uses and the hosting region. The ones that state a region today say EU · Azure · Frankfurt."],
    ["Your brief", "Nothing is attached to a task unless you attach it, and the run history shows what was sent and what came back."],
  ];
  const legal = [
    ["/legal/privacy-policy", "Privacy policy"],
    ["/legal/dpa", "Data processing addendum"],
    ["/legal/terms-of-service", "Terms of service"],
    ["/legal/acceptable-use", "Acceptable use"],
    ["/enterprise", "Enterprise: the buying path"],
  ];
  const faq = [
    ["Is Sokosumi GDPR compliant?", "Sokosumi processes personal data in accordance with the GDPR and applicable national data protection laws; the detail is in the privacy policy and the DPA. GDPR is a regulation, not a certification scheme, so there is no badge to hold. A vendor showing you a “GDPR certified” logo made it themselves."],
    ["Does Sokosumi hold ISO 27001 or SOC 2?", "No. Neither certification is held today, and we would rather say so here than let a procurement process discover it later. If your review needs one, tell us what it needs and we will tell you where we stand."],
    ["Is Sokosumi EU AI Act compliant?", "“EU AI Act certified” is not a thing that exists to be claimed. What Sokosumi does is concrete: every vendor classifies its agent's risk tier before the listing goes live, and the terms shown to users are there to meet the Act's transparency requirements. Obligations follow from how a system is used, so your own use still needs your own assessment."],
    ["Is everything hosted in Europe?", "The marketplace is operated in the EU. Most coworkers aren't ours: independent vendors build and run them, so we don't promise a hosting region on their behalf. Where a vendor states one, it's on the listing; Serviceplan's own coworkers run on Azure in Frankfurt."],
    ["Which models do the coworkers use?", "Claude, Mistral, OpenAI and Grok appear across the coworker listings that name a model. Not every vendor has filled that field in yet, so treat the listing as the source of truth for the coworker you are about to brief rather than assuming a house model."],
    ["What exactly is open source?", "The marketplace monorepo and the payment service are MIT licensed; the Kodosumi runtime that executes agentic services is Apache-2.0. All three are public on GitHub under the masumi-network organisation. The individual coworkers belong to their vendors and are licensed by them."],
    ["Why does European AI matter for a marketing team?", "Mostly it is procurement. Where data is processed, which model saw the brief, and who is accountable are the questions a legal or security review asks before a tool is approved. You can answer all three from a listing instead of a sales call."],
  ].map(([q, a]) => ({ question: t(q), answer: t(a) }));

  const card = "bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 h-full";
  const body = "text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]";

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: t("European AI for marketing teams"), url: "https://www.masumi.network/european-ai" }} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("European AI") }]} />
          <section className="mt-10 bg-black text-white rounded-(--radius-xl) px-8 py-14 md:px-16 md:py-20">
            <p className="text-(length:--text-sm) text-white/60 mb-3">{t("Built in Europe")}</p>
            <h1 className="mb-4 max-w-[720px]">{t("European AI for marketing teams")}</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-white/70 max-w-[640px] leading-[1.55]">{t("Most AI tooling a European marketing team can buy is American, closed, and vague about where your brief ends up. Sokosumi is built the other way round. This page shows the evidence instead of a badge.")}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 border-t border-white/15 pt-8">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-(length:--text-sm)">{t(k)}</dt>
                  <dd className="text-(length:--text-sm) text-white/60 mt-1 leading-[1.5]">{t(v)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </FadeIn>

        <section className="mt-16">
          <FadeIn><h2 className="mb-6">{t("Where your work actually runs")}</h2></FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {run.map(([k, v], i) => (
              <FadeIn key={k} delay={i * 40}>
                <div className={card}>
                  <h3 className="mb-2">{t(k)}</h3>
                  <p className={body}>{t(v)}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <FadeIn>
            <h2 className="mb-2">{t("The stack, and where it sits")}</h2>
            <p className={`${body} mb-6`}>{t("The application, the database and Serviceplan's own coworkers all run in European regions.")}</p>
          </FadeIn>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INFRA.map(([slug, name, role, where], i) => (
              <FadeIn key={slug} delay={i * 40}>
                <li className={`${card} flex flex-col`}>
                  <img src={`/assets/logos/infra/${slug}.svg`} alt="" height={28} className="h-7 w-auto self-start" loading="lazy" decoding="async" />
                  <span className="text-(length:--text-sm) text-(--color-ink) mt-4">{name}</span>
                  <span className={body}>{t(role)}</span>
                  <span className={`${body} mt-2`}>{where.startsWith("EU region") ? t(where) : where}</span>
                </li>
              </FadeIn>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <FadeIn>
            <h2 className="mb-2">{t("You pick the specialist, so you pick the model")}</h2>
            <p className={`${body} mb-6`}>{t("Coworkers on the marketplace name these models today. Hiring a different specialist for the same job is how you change the model behind it.")}</p>
          </FadeIn>
          <FadeIn>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {MODELS.map(([slug, name, by]) => (
                <li key={slug} className={`${card} flex flex-col`}>
                  <img src={`/assets/logos/models/${slug}.svg`} alt="" height={22} className="h-[22px] w-auto self-start" loading="lazy" decoding="async" />
                  <span className="text-(length:--text-sm) text-(--color-ink) mt-4">{name}</span>
                  <span className={body}>{by}</span>
                </li>
              ))}
            </ul>
            <p className={`${body} mt-4`}>{t("Named on coworker listings where the vendor has provided them. Check the listing before you send anything sensitive.")}</p>
          </FadeIn>
        </section>

        <section className="mt-16">
          <FadeIn>
            <h2 className="mb-2">{t("Every vendor classifies its risk tier before going live")}</h2>
            <p className={`${body} mb-6 max-w-[680px]`}>{t("There is no such thing as an “EU AI Act certificate”. What exists is the classification the Act requires, and on Sokosumi it is part of listing an agent.")}</p>
          </FadeIn>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIERS.map(([key, eg, note], i) => (
              <FadeIn key={key} delay={i * 40}>
                <li className={card}>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mb-2">{t(key)}</h3>
                  <p className={body}>{t(eg)}</p>
                  <p className={`${body} mt-3 text-(--color-ink)`}>{t(note)}</p>
                </li>
              </FadeIn>
            ))}
          </ol>
          <FadeIn>
            <p className={`${body} mt-4`}>
              {t("Which obligations apply depends on how you use a system, so your own use still needs your own assessment.")}{" "}
              <a href={EU_AI_ACT} target="_blank" rel="noreferrer" className="text-(--color-ink) underline underline-offset-2 hover:opacity-70">{t("Read the EU AI Act")} ↗</a>
            </p>
          </FadeIn>
        </section>

        <FadeIn>
          <section className="mt-16 bg-black text-white rounded-(--radius-xl) px-8 py-14 md:px-16">
            <p className="text-(length:--text-sm) text-white/60 mb-3">{t("Open source")}</p>
            <h2 className="mb-2">{t("Open source, with the licences named")}</h2>
            <p className="text-(length:--text-sm) text-white/60 mb-8">{t("The repositories are public and these are the licences.")}</p>
            <ul className="flex flex-col divide-y divide-white/15 border-t border-white/15">
              {REPOS.map(([repo, licence, what]) => (
                <li key={repo}>
                  <a href={`https://github.com/masumi-network/${repo}`} target="_blank" rel="noreferrer" className="grid grid-cols-1 md:grid-cols-[80px_1fr_auto] gap-2 md:gap-6 py-5 hover:opacity-70">
                    <span className="text-(length:--text-sm) text-white/60">{licence}</span>
                    <span>
                      <code className="text-(length:--text-sm)">masumi-network/{repo}</code>
                      <span className="block text-(length:--text-sm) text-white/60 mt-1">{t(what)}</span>
                    </span>
                    <span className="text-(length:--text-sm)">{t("View on GitHub")} ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </FadeIn>

        <FadeIn>
          <section className="mt-16">
            <h2 className="mb-6">{t("Legal documents")}</h2>
            <ul className="flex flex-col divide-y divide-(--color-rule) border-t border-(--color-rule) max-w-[680px]">
              {legal.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="flex items-center justify-between py-4 text-(length:--text-sm) text-(--color-ink) hover:opacity-70">
                    {t(label)} <span aria-hidden>↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </FadeIn>
      </div>

      <RenderBlocks blocks={[
        { blockType: "faq", heading: t("European AI: common questions"), items: faq },
        { blockType: "ctaBand", heading: t("Check it on one task"), subheading: t("250 free credits per seat. No card, no sales call."), ctaLabel: t("Sign Up"), ctaHref: SIGNUP },
      ]} />
    </main>
  );
}
