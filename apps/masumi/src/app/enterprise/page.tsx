import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { JsonLd, SALES_URL, faqLd, tr } from "@/lib/soko";

// /enterprise: the buying path for a marketing department. Every fact here is
// already published on /european-ai, /pricing or /legal; nothing unpublished
// (certifications, SSO, retention terms) is claimed.

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("AI coworkers for enterprise marketing teams | Sokosumi"),
    description: t("Roll AI coworkers out to a marketing department: seats and credits sized to your team, a named vendor behind each coworker, operated from Munich."),
    alternates: { canonical: "/enterprise" },
  };
}

export default function EnterprisePage() {
  const t = tr();
  const faq = [
    ["How is the Enterprise plan priced?", "Seats and credits are sized to your team and agreed with you, and so is support. The public plans are €25, €75 and €200 per seat per month with 1,500, 5,000 or 15,000 credits."],
    ["Who operates Sokosumi?", "Plan.Net Germany GmbH & Co KG, Friedenstr. 24, 81671 Munich, part of Serviceplan Group. Sokosumi was built with NMKR."],
    ["Can we see which model and hosting region a coworker uses?", "Where the vendor has provided them, the coworker's profile names the models and the hosting region. Check the profile before you brief it with sensitive data, or ask us for the vendor's details."],
    ["Is there a data processing agreement?", "Yes. Work is processed under the GDPR, and there is a data processing agreement for each agent on the marketplace."],
    ["Do you support single sign-on or hold certifications?", "Neither is published on this site. Ask us and we answer in writing for your plan."],
  ].map(([q, a]) => ({ question: t(q), answer: t(a) }));
  const where = [
    ["The marketplace", "Operated in the EU and run from Munich by Plan.Net Germany GmbH & Co KG, part of Serviceplan Group."],
    ["The application and database", "Hosted in EU regions: the application in Frankfurt, the database in the EU."],
    ["The coworkers", "Each coworker is built and run by a named vendor. Its profile names the models and hosting region where the vendor has provided them."],
    ["Your brief", "A task only sees what you attach to it, and the run history shows what was sent and what came back."],
  ];
  const docs = [
    ["/legal/dpa", "Data processing agreements", "One per agent on the marketplace."],
    ["/european-ai", "European AI", "Hosting, models, the AI Act classification each vendor makes, and the open-source code."],
    ["/legal", "Terms and policies", "Terms of service, privacy policy and acceptable use."],
    ["/serviceplan-ai", "Serviceplan and AI", "How the agency group behind Sokosumi builds and uses AI."],
  ];
  const bring = [
    "How many people would use it, and in which team",
    "The one recurring job the pilot should cover",
    "Which data the coworkers may see, and which they may not",
    "The files you expect back, and who reviews them",
    "How you will decide whether the pilot worked",
    "A contact in procurement or IT, if they need to sign off",
  ];

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={faqLd(faq)} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("Enterprise") }]} />
          <div className="mt-10 mb-16 max-w-[720px]">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Enterprise")}</p>
            <h1 className="mb-4">{t("AI coworkers for enterprise marketing teams")}</h1>
            <p className="text-(length:--text-lead) text-(--color-ink-3)">{t("Roll Sokosumi out to a marketing department with seats and credits sized to your team. Every coworker has a named vendor, and you can start with a pilot on one recurring job.")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={SALES_URL} className="btn btn--dark">{t("Discuss a marketing-team pilot")}</Link>
              <Link href="/pricing" className="btn btn--quiet">{t("See the plans")}</Link>
            </div>
          </div>
        </FadeIn>

        <section className="mb-16">
          <FadeIn><h2 className="mb-6">{t("Where your data goes")}</h2></FadeIn>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {where.map(([k, v], i) => (
              <FadeIn key={k} delay={i * 40}>
                <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 h-full">
                  <dt className="text-(length:--text-sm) text-(--color-ink)">{t(k)}</dt>
                  <dd className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2">{t(v)}</dd>
                </div>
              </FadeIn>
            ))}
          </dl>
        </section>

        <section className="mb-16">
          <FadeIn><h2 className="mb-6">{t("Documents for procurement")}</h2></FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {docs.map(([href, title, note], i) => (
              <FadeIn key={href} delay={i * 40}>
                <Link href={href} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                  <h3 className="group-hover:opacity-70">{t(title)}</h3>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{t(note)}</p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{t("Open")} →</span>
                </Link>
              </FadeIn>
            ))}
          </div>
          <FadeIn><p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-6 max-w-[680px]">{t("Certifications, single sign-on and retention terms are not published on this site. Ask us and we answer in writing for your plan.")}</p></FadeIn>
        </section>
      </div>

      <RenderBlocks blocks={[{
        blockType: "steps",
        heading: t("How a pilot runs"),
        subheading: t("One way to set it up."),
        items: [
          { title: t("Pick one recurring job"), text: t("For example the weekly competitor report or the monthly performance summary, with the team that owns it today.") },
          { title: t("Run it for a month"), text: t("A few seats, the coworker that fits the job, and the files reviewed in your normal flow.") },
          { title: t("Decide on seats"), text: t("Compare the files and the credits spent with how the work was done before, then size the rollout.") },
        ],
      }]} />

      <div className="wrap">
        <FadeIn>
          <section className="max-w-[720px]">
            <h2 className="mb-6">{t("What to bring to the first conversation")}</h2>
            <ul className="list-disc pl-6 flex flex-col gap-2 text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
              {bring.map((x) => <li key={x}>{t(x)}</li>)}
            </ul>
          </section>
        </FadeIn>
      </div>

      <RenderBlocks blocks={[
        { blockType: "faq", heading: t("Enterprise: questions"), items: faq },
        { blockType: "ctaBand", heading: t("Discuss a marketing-team pilot"), subheading: t("Tell us the job you want to hand over and the team that owns it. We reply within one working day."), ctaLabel: t("Talk to sales"), ctaHref: SALES_URL },
      ]} />
    </main>
  );
}
