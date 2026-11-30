import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks, type PageBlock } from "@/components/CmsBlocks";
import { loadCollection } from "@/lib/cms-files";
import { getRequestLocale } from "@/lib/request-locale";
import { JsonLd, SALES_URL, SIGNUP, SITE_CONFIG, tr } from "@/lib/soko";
import { PlanBoard } from "./PlanBoard";

// /pricing: the plans the product's own plan picker lists, a monthly price and
// the credits a seat gets. No per-credit rate is published, so none is shown.

type Testimonial = { quote: string; name: string; role?: string; avatar?: { url?: string; alt?: string } | null; active?: boolean; order?: number };

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("Pricing: credits per seat, free plan included | Sokosumi"),
    description: t("Sokosumi is priced per seat and month: Free with 250 credits, Starter €25, Standard €75, Pro €200, each with monthly credits. Enterprise on request."),
    alternates: { canonical: "/pricing" },
  };
}

export default async function PricingPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = (await searchParams) ?? {};
  const locale = getRequestLocale();
  const t = tr(locale);
  const plans = SITE_CONFIG.plans[locale];
  const ent = SITE_CONFIG.enterprise[locale];
  const seatsRaw = parseInt(String(Array.isArray(sp.seats) ? sp.seats[0] : sp.seats ?? ""), 10);
  const seats = Number.isFinite(seatsRaw) && seatsRaw >= 1 ? Math.min(seatsRaw, 9999) : 1;
  const quote = (loadCollection("testimonials", locale) as unknown as Testimonial[]).filter((x) => x.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];

  const offer = (p: { name: string; price: string; tagline: string }) => {
    const amt = p.price === "Free" ? "0" : (p.price.match(/[\d.,]+/) || [null])[0]?.replace(/,/g, "");
    return { "@type": "Offer", name: p.name, description: p.tagline, url: "https://www.masumi.network/pricing", ...(amt ? { price: amt, priceCurrency: "EUR" } : { availability: "https://schema.org/InStock" }) };
  };
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Sokosumi",
    description: "AI coworkers with real roles that deliver finished marketing work, sold per seat with credits included.",
    offers: { "@type": "AggregateOffer", offerCount: plans.length + 1, lowPrice: "0", highPrice: "200", priceCurrency: "EUR", offers: [...plans, ent].map(offer) },
  };

  const blocks: PageBlock[] = [
    ...(quote ? [{ blockType: "testimonials" as const, heading: t("What users say about the work"), items: [{ quote: quote.quote, name: quote.name, role: quote.role, avatar: quote.avatar ?? undefined }] }] : []),
    { blockType: "ctaBand", heading: t("Get started on the free plan"), subheading: t("250 credits per seat. No credit card required."), ctaLabel: t("Get started"), ctaHref: SIGNUP },
  ];

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={ld} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("Pricing") }]} />
          <div className="mt-10 mb-12 text-center">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Pricing")}</p>
            <h1 className="mb-4">{t("Plans and credits")}</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[560px] mx-auto leading-[1.5]">{t("Credits per seat on every plan. Start free; upgrade when you run more work.")}</p>
          </div>
        </FadeIn>
        <PlanBoard
          plans={plans}
          locale={locale}
          signup={SIGNUP}
          initialSeats={seats}
          labels={{
            teamSize: t("Team size"),
            seat: t("seat"),
            seats: t("seats"),
            forOne: t("For {n} seat"),
            forMany: t("For {n} seats"),
            free: t("Free"),
            perMonth: t("per month"),
            noCard: t("No credit card required"),
            credits: t("credits"),
            creditsPerSeat: t("credits per seat"),
            getStarted: t("Get started"),
          }}
        />
        <FadeIn delay={160}>
          <article className="bg-black text-white rounded-(--radius-xl) px-8 py-10 mt-4 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <h2>{ent.name}</h2>
              <p className="text-(length:--text-sm) text-white/60 mt-2">{t(ent.tagline)}</p>
            </div>
            <p>
              <span className="text-(length:--text-heading)">{t(ent.price)}</span>
              {ent.per && <span className="block text-(length:--text-sm) text-white/60 mt-1">{t(ent.per)}</span>}
            </p>
            <div className="flex flex-col items-start gap-3">
              <Link href={SALES_URL} className="btn bg-white text-(--color-ink) hover:opacity-90">{t("Talk to sales")}</Link>
              <Link href="/enterprise" className="text-(length:--text-sm) text-white/80 underline underline-offset-2 hover:opacity-70">{t("What Enterprise covers →")}</Link>
            </div>
          </article>
        </FadeIn>
      </div>
      <RenderBlocks blocks={blocks} />
    </main>
  );
}
