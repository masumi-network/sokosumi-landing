import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ToolCta } from "../ui";
import { CALCS } from "./data";

export const metadata: Metadata = {
  title: "Marketing calculators: CPM, ROAS, CTR, LTV & more",
  description: "Eight free marketing calculators: CPM, ROAS, CTR, CPC, CPA, LTV, CAC and engagement rate. Each shows the formula and a worked example. No sign-up.",
  alternates: { canonical: "/tools/calculators" },
};

export default function CalculatorsHub() {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: "Tools", href: "/tools" }, { label: "Calculators" }]} />
          <div className="mt-10 mb-10 max-w-[720px]">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">Free tools</p>
            <h1 className="mb-4">Marketing calculators</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) leading-[1.5]">The numbers marketers work out every week, each with the formula and a worked example. The ad-metric calculators solve in any direction: enter what you have, get what you need.</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CALCS.map((c, i) => (
            <FadeIn key={c.slug} delay={i * 40}>
              <Link href={`/tools/${c.slug}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                <code className="text-(length:--text-xs) text-(--color-ink-3)">{c.formula}</code>
                <h2 className="mt-3 group-hover:opacity-70">{c.name}</h2>
                <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{c.short}</p>
                <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Open →</span>
              </Link>
            </FadeIn>
          ))}
        </div>
        <ToolCta heading="The math is free. So is your first coworker." subheading="Sokosumi's AI coworkers run the campaigns these numbers come from." />
      </div>
    </main>
  );
}
