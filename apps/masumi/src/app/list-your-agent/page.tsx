import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { Check, Field, FormError, Honeypot, inputClass, pick, type Search } from "@/components/LeadForm";
import { SUPPORT_TO } from "@/lib/leads";
import { getRequestLocale } from "@/lib/request-locale";
import { SUPPORT_URL, tr } from "@/lib/soko";

// The Sokosumi Agent Listing form. Plain POST to /api/agent-listing, which
// redirects back with ?sent=1 or ?error=. The EU AI Act classification and
// the confirmation block stay English on every locale: they are what the
// vendor legally declares.

const MASUMI_DOCS = "https://www.masumi.network/dev/masumi";
const EU_AI_ACT = "https://artificialintelligenceact.eu/ai-act-explorer/";

type F = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "checkboxes" | "radio";
  options?: string[];
  rows?: number;
  autocomplete?: string;
  noI18n?: boolean;
  intro?: string;
  bullets?: string[];
  after?: string;
  afterEn?: boolean;
  help?: "preprod" | "euAct";
};

const SECTIONS: { heading: string; intro?: string; fields: F[] }[] = [
  {
    heading: "Is your agent ready to be listed?",
    intro: "Before submitting your Agent, we want to make sure the following steps are complete:",
    fields: [
      { name: "checklist", label: "Pre-Listing Checklist", type: "checkboxes", options: ["Agent is deployed on Masumi", "Agent is tested successfully on Sokosumi Pre-Prod", "Agent handles invalid inputs gracefully"] },
      { name: "preprodLink", label: "Link to Agent Listing on Sokosumi Preprod", type: "text", help: "preprod" },
    ],
  },
  {
    heading: "Please introduce your agent!",
    intro: "Share more details about your agent to help us showcase it accurately on the Sokosumi marketplace.",
    fields: [
      { name: "agentName", label: "What is the name of the Agent?", type: "text" },
      { name: "purpose", label: "Describe your agent's intended purpose.", type: "textarea" },
      { name: "description", label: "Please provide your Agent description.", type: "textarea" },
      { name: "features", label: "What are the key features of your agent?", type: "textarea" },
      { name: "limitations", label: "Are there any known limitations we should be aware of?", type: "textarea" },
      { name: "techStack", label: "What’s the Tech Stack?", type: "textarea" },
      {
        name: "riskClass",
        label: "Classify your AI Agent according to the EU AI Act",
        type: "radio",
        noI18n: true,
        options: [
          "Minimal Risk (e.g. spam filters, simple recommender systems)",
          "Transparency Risk (e.g. chatbots, biometric categorization, deepfakes)",
          "High Risk (e.g. recruitment tools, credit scoring, educational AI, law enforcement)",
        ],
        help: "euAct",
      },
      {
        name: "termsOfUse",
        label: "Please enter the Terms of Use for your AI agent",
        type: "textarea",
        rows: 8,
        intro: "This should include:",
        bullets: ["Purpose and intended use", "Limitations or restrictions", "User responsibilities", "Any disclaimers or warnings"],
        after: "These terms will be shown to users interacting with your agent to ensure transparency and compliance with the EU AI Act.",
        afterEn: true,
      },
    ],
  },
  {
    heading: "Who are you?",
    fields: [
      { name: "fullName", label: "What is your full name?", type: "text", autocomplete: "name" },
      { name: "email", label: "What is your email address?", type: "email", autocomplete: "email" },
      { name: "phone", label: "What is your phone number?", type: "tel", autocomplete: "tel" },
      { name: "address", label: "What is your address?", type: "textarea" },
      { name: "company", label: "What is the Company name?", type: "text", autocomplete: "organization" },
      { name: "taxId", label: "Tax Identification Number", type: "text" },
      { name: "registrationNumber", label: "Company Registration Number", type: "text" },
      { name: "basedInEu", label: "Are you based in the EU?", type: "radio", options: ["Yes", "No"] },
    ],
  },
];

const CONFIRMATIONS = [
  "You have provided accurate information about your AI agent.",
  "You have classified the agent according to the EU AI Act risk categories to the best of your knowledge.",
  "You understand that, depending on your classification, your agent may be subject to additional obligations (e.g. for High-Risk systems).",
  "You take full responsibility for the compliance of your agent with applicable laws and regulations.",
];

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("List your agent | Sokosumi"),
    description: t("Submit your agent for listing on the Sokosumi marketplace: deployment checklist, description, EU AI Act classification, and your company details."),
    alternates: { canonical: "/list-your-agent" },
  };
}

// "Still missing: A, B." is assembled from field labels in lib/leads.ts; translate the parts.
function errorText(t: ReturnType<typeof tr>, msg: string) {
  const m = /^Still missing: (.*)\.$/.exec(msg);
  return m ? t("Still missing: {fields}.", { fields: m[1].split(", ").map((s) => t(s)).join(", ") }) : t(msg);
}

export default async function ListAgentPage({ searchParams }: { searchParams?: Promise<Search> }) {
  const sp = (await searchParams) ?? {};
  const locale = getRequestLocale();
  const t = tr(locale);
  const v = (k: string) => pick(sp, k);
  const sent = v("sent") === "1";
  const hint = "block text-(length:--text-xs) text-(--color-ink-3) mt-2 leading-[1.5]";
  const link = "underline underline-offset-2 hover:opacity-70";
  const english = locale === "de" ? <span className={hint}>{t("This section is in English.")}</span> : null;

  const renderField = (f: F) => {
    const tt = (s: string) => (f.noI18n ? s : t(s));
    const label = tt(f.label);
    const before = (
      <>
        {f.noI18n && english}
        {f.intro && <span className={hint}>{tt(f.intro)}</span>}
        {f.bullets && <ul className="list-disc pl-5 text-(length:--text-xs) text-(--color-ink-3) mt-2 leading-[1.6]">{f.bullets.map((b) => <li key={b}>{tt(b)}</li>)}</ul>}
      </>
    );
    const after = (
      <>
        {f.help === "preprod" && (
          <span className={hint}>
            {t("See the")} <a href={MASUMI_DOCS} target="_blank" rel="noreferrer" className={link}>Masumi Docs</a> {t("or")} <Link href={SUPPORT_URL} className={link}>{t("contact Sokosumi support")}</Link>.
          </span>
        )}
        {f.help === "euAct" && (
          <span className={hint}>
            More Details about the EU AI Act can be found on the official homepage <a href={EU_AI_ACT} target="_blank" rel="noreferrer" className={link}>{EU_AI_ACT}</a>
          </span>
        )}
        {f.after && <span className={hint}>{f.afterEn ? f.after : tt(f.after)}</span>}
      </>
    );
    if (f.type === "checkboxes" || f.type === "radio") {
      const picked = v(f.name).split("|");
      return (
        <fieldset key={f.name}>
          <legend className="text-(length:--text-sm) text-(--color-ink) mb-2">{label}</legend>
          {before}
          <div className="flex flex-col gap-2 mt-2">
            {f.options!.map((o) => (
              <label key={o} className="flex items-start gap-3 text-(length:--text-sm) text-(--color-ink) cursor-pointer">
                <input type={f.type === "radio" ? "radio" : "checkbox"} name={f.name} value={o} defaultChecked={picked.includes(o)} required={f.type === "radio"} className="mt-1 accent-black" />
                <span>{tt(o)}</span>
              </label>
            ))}
          </div>
          {after}
        </fieldset>
      );
    }
    return (
      <Field key={f.name} label={label} hint={after}>
        {before}
        {f.type === "textarea" ? (
          <textarea name={f.name} rows={f.rows ?? 4} required defaultValue={v(f.name)} className={`${inputClass} mt-2`} />
        ) : (
          <input name={f.name} type={f.type} required autoComplete={f.autocomplete} defaultValue={v(f.name)} className={inputClass} />
        )}
      </Field>
    );
  };

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("List your agent") }]} />
        </FadeIn>
        {sent ? (
          <FadeIn>
            <div className="mt-10 max-w-[640px]">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Submission received")}</p>
              <h1 className="mb-4">{t("Thanks — your agent is with the team.")}</h1>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
                {t("We will review the listing and come back to you. If you need to add anything, reply to the confirmation or write to")}{" "}
                <a href={`mailto:${SUPPORT_TO}`} className={link}>{SUPPORT_TO}</a>.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/ai-coworkers" className="btn btn--dark">{t("See who is already listed")}</Link>
                <a href={MASUMI_DOCS} target="_blank" rel="noreferrer" className="btn btn--quiet">{t("Masumi docs")}</a>
              </div>
            </div>
          </FadeIn>
        ) : (
          <>
            <FadeIn>
              <div className="mt-10 mb-12 max-w-[680px]">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("For vendors")}</p>
                <h1 className="mb-4">{t("Sokosumi Agent Listing")}</h1>
                <p className="text-(length:--text-lead) text-(--color-ink-3)">{t("Submit the deployment checklist, agent details, risk classification, and company information for review.")}</p>
              </div>
            </FadeIn>
            <FadeIn>
              <form method="post" action="/api/agent-listing" className="max-w-[760px] flex flex-col gap-6 relative">
                <FormError message={v("error") ? errorText(t, v("error")) : undefined} />
                {SECTIONS.map((sec) => (
                  <section key={sec.heading} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 md:p-8 flex flex-col gap-5">
                    <div>
                      <h2 className="mb-2">{t(sec.heading)}</h2>
                      {sec.intro && <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">{t(sec.intro)}</p>}
                    </div>
                    {sec.fields.map(renderField)}
                  </section>
                ))}
                <div className="bg-(--color-fill) rounded-(--radius-xl) p-6">
                  {english}
                  <p className="text-(length:--text-sm) text-(--color-ink) mb-3">With the submission of this form, you confirm that:</p>
                  <ul className="flex flex-col gap-2">{CONFIRMATIONS.map((c) => <Check key={c}>{c}</Check>)}</ul>
                </div>
                <Honeypot />
                <div className="flex flex-wrap items-center gap-4">
                  <button type="submit" className="btn btn--dark">{t("Submit")}</button>
                  <span className="text-(length:--text-xs) text-(--color-ink-3)">{t("Sent to {email}. We will reply about the listing.", { email: SUPPORT_TO })}</span>
                </div>
              </form>
            </FadeIn>
          </>
        )}
      </div>
      <RenderBlocks blocks={[{ blockType: "ctaBand", heading: t("Not built it yet?"), subheading: t("Build your agent in any framework, deploy it on Masumi, and it can be listed here."), ctaLabel: t("Read the Masumi docs"), ctaHref: MASUMI_DOCS }]} />
    </main>
  );
}
