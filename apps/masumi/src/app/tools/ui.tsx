// Shared furniture for the free-tool pages: intro, prose section, FAQ (with
// FAQPage JSON-LD) and the closing CTA band. Landing vocabulary only.
import type { ReactNode } from "react";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";

export const SITE = "https://www.masumi.network";
export const SIGNUP = "https://app.sokosumi.com/signup";

export const bodyCls = "text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]";
export const labelCls = "block text-(length:--text-sm) text-(--color-ink-3) mb-2";
export const inputCls =
  "w-full rounded-(--radius-md) border border-(--color-rule) bg-white px-4 py-3 text-(length:--text-sm) text-(--color-ink) focus:outline-none focus:border-(--color-ink)";
export const cardCls = "bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6";
export const linkCls = "underline underline-offset-2 hover:opacity-70";

export function ToolIntro({ crumbs, title, lede, eyebrow = "Tool · Free" }: { crumbs: Crumb[]; title: string; lede?: string; eyebrow?: string }) {
  return (
    <FadeIn>
      <Breadcrumbs items={crumbs} />
      <div className="mt-10 mb-10 max-w-[720px]">
        <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{eyebrow}</p>
        <h1 className="mb-4">{title}</h1>
        {lede && <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) leading-[1.5]">{lede}</p>}
      </div>
    </FadeIn>
  );
}

export function ToolSection({ heading, children, id }: { heading: string; children: ReactNode; id?: string }) {
  return (
    <FadeIn>
      <section id={id} className="mt-16 max-w-[820px]">
        <h2 className="mb-4">{heading}</h2>
        <div className={`${bodyCls} space-y-4`}>{children}</div>
      </section>
    </FadeIn>
  );
}

export type FaqItem = { q: string; a: string };

export function ToolFaq({ items, path }: { items: FaqItem[]; path: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE}${path}#faq`,
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  return (
    <FadeIn>
      <section id="faq" className="mt-16 max-w-[820px]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <h2 className="mb-8">Questions</h2>
        <div className="border-t border-(--color-rule)">
          {items.map((it, i) => (
            <details key={i} className="group border-b border-(--color-rule) py-5">
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <span className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink) pr-4">{it.q}</span>
                <span className="text-(length:--text-lead) text-(--color-ink-3) group-open:rotate-45 transition-transform shrink-0">+</span>
              </summary>
              <p className="mt-4 text-(length:--text-sm) text-(--color-ink-3) leading-[1.65] max-w-[680px]">{it.a}</p>
            </details>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}

export function ToolCta({ heading, subheading, label = "Start free" }: { heading: string; subheading?: string; label?: string }) {
  return (
    <FadeIn>
      <div className="mt-20 bg-black text-white rounded-(--radius-xl) px-8 py-14 text-center">
        <h2>{heading}</h2>
        {subheading && <p className="text-(length:--text-sm) text-white/60 max-w-[520px] mx-auto mt-4 leading-[1.55]">{subheading}</p>}
        <a href={SIGNUP} className="inline-flex items-center text-(length:--text-sm) bg-white text-(--color-ink) px-6 py-3 rounded-(--radius-pill) hover:opacity-70 transition-opacity mt-8">
          {label}
        </a>
      </div>
    </FadeIn>
  );
}

// WebApplication JSON-LD, as the old tool pages carried.
export function AppJsonLd({ path, name, description, category = "BusinessApplication" }: { path: string; name: string; description: string; category?: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${SITE}${path}#software`,
    name,
    applicationCategory: category,
    operatingSystem: "Web",
    url: `${SITE}${path}`,
    description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}
