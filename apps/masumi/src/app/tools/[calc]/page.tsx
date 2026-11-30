import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn } from "@summation/shared";
import Calculator from "../calculators/Calculator";
import { CALCS, EXTRA, bySlug } from "../calculators/data";
import { AppJsonLd, ToolCta, ToolFaq, ToolIntro, ToolSection, bodyCls, linkCls } from "../ui";

// /tools/<slug>-calculator for the eight calculators; anything else 404s.
export const dynamicParams = false;
export function generateStaticParams() {
  return CALCS.map((c) => ({ calc: c.slug }));
}

type Props = { params: Promise<{ calc: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = bySlug((await params).calc);
  if (!c) return {};
  return { title: c.title, description: c.description, alternates: { canonical: `/tools/${c.slug}` } };
}

export default async function CalculatorPage({ params }: Props) {
  const c = bySlug((await params).calc);
  if (!c) notFound();
  const path = `/tools/${c.slug}`;
  const hint = c.mode === "solve" ? "Fill any two fields and we calculate the third." : "Fill in what you know, then calculate.";
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <AppJsonLd path={path} name={`Sokosumi ${c.name}`} description={c.description} />
        <ToolIntro crumbs={[{ label: "Tools", href: "/tools" }, { label: "Calculators", href: "/tools/calculators" }, { label: c.name }]} title={c.name} />
        <FadeIn>
          <Calculator id={c.calc} fields={c.fields} hint={hint} />
          <p className="mt-4"><code className="text-(length:--text-xs) text-(--color-ink-3)">{c.formula}</code></p>
        </FadeIn>

        <ToolSection heading={c.whatHeading || `What is ${c.name.replace(" Calculator", "")}?`}>
          {c.what.map((p, i) => <p key={i}>{p}</p>)}
          <h3 className="pt-2">Worked example</h3>
          <p dangerouslySetInnerHTML={{ __html: c.example }} />
        </ToolSection>

        {c.slug === "roas-calculator" && (
          <ToolSection heading="Break-even ROAS calculator">
            <p>ROAS ignores your costs. Break-even ROAS is the return at which a campaign stops losing money: <code>100 ÷ gross margin %</code>. At a 40% margin you need a 2.5× ROAS just to break even.</p>
            <Calculator id="breakeven" mini fields={[{ key: "margin", label: "Gross margin", unit: "%", placeholder: "40" }]} />
          </ToolSection>
        )}
        {(EXTRA[c.slug] || []).map((s) => (
          <ToolSection key={s.heading} heading={s.heading}><p>{s.text}</p></ToolSection>
        ))}

        <ToolFaq items={c.faq} path={path} />

        <FadeIn>
          <nav aria-label="More calculators" className="mt-16 max-w-[820px]">
            <h2 className="mb-4">More marketing calculators</h2>
            <p className={`${bodyCls} flex flex-wrap gap-x-4 gap-y-2`}>
              {CALCS.filter((o) => o.slug !== c.slug).map((o) => <Link key={o.slug} href={`/tools/${o.slug}`} className={linkCls}>{o.name}</Link>)}
              <Link href="/tools" className={linkCls}>All free tools</Link>
            </p>
          </nav>
        </FadeIn>
        <ToolCta heading="The math is free. So is your first coworker." subheading="Sokosumi's AI coworkers run the campaigns these numbers come from." />
      </div>
    </main>
  );
}
