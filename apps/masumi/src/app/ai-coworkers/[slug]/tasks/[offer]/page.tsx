import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getCoworker, getOffer, getOffers, isDelisted, SIGNUP } from "@/lib/coworkers";

export function generateStaticParams() {
  return getOffers().map((o) => ({ slug: o.agentSlug, offer: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; offer: string }> }): Promise<Metadata> {
  const { slug, offer } = await params;
  const c = getCoworker(slug);
  const o = c && getOffer(slug, offer);
  if (!c || !o) return { title: "Not found" };
  return {
    title: `${o.title}: a task for ${c.name}`,
    description: o.description || o.deliverable || `${c.name} does this task on request.`,
    alternates: { canonical: `/ai-coworkers/${c.slug}/tasks/${o.slug}` },
  };
}

export default async function OfferPage({ params }: { params: Promise<{ slug: string; offer: string }> }) {
  const { slug, offer } = await params;
  const c = getCoworker(slug);
  const o = c && getOffer(slug, offer);
  if (!c && isDelisted(slug)) permanentRedirect("/ai-coworkers");
  if (!c || !o) notFound();
  const outputs = (o.outputs ?? []).filter((x) => x.url || x.text);
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[960px] mx-auto px-4 md:px-8">
          <Breadcrumbs items={[{ label: "AI coworkers", href: "/ai-coworkers" }, { label: c.name, href: `/ai-coworkers/${c.slug}` }, { label: o.title }]} />
          <p className="mt-10 text-[11px] text-[#999] uppercase tracking-[0.18em] font-mono mb-3">{o.category ?? "Task"}{o.output ? ` · ${o.output}` : ""} · by {c.name}</p>
          <h1 className="text-[36px] md:text-[48px] font-normal tracking-[-1px] leading-[1.1] text-black">{o.title}</h1>
          {(o.description || o.deliverable) && <p className="text-[17px] text-[#333] leading-[1.6] mt-5 max-w-[640px]">{o.description || o.deliverable}</p>}
          {o.description && o.deliverable && <p className="text-[15px] text-[#666] mt-3 max-w-[640px]"><span className="text-black">You get:</span> {o.deliverable}</p>}

          {o.prompt && (
            <section className="mt-12">
              <h2 className="text-[20px] font-medium text-black mb-4">The brief</h2>
              <blockquote className="border-l-2 border-[#FA008C] pl-5 text-[16px] text-[#333] leading-[1.7] whitespace-pre-line">{o.prompt}</blockquote>
            </section>
          )}

          {outputs.length > 0 && (
            <section className="mt-12">
              <h2 className="text-[20px] font-medium text-black mb-4">Sample result</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {outputs.map((x, i) =>
                  x.type === "image" && x.url ? (
                    <a key={i} href={x.url} target="_blank" rel="noreferrer" className="block border border-black/[0.06] bg-[#fafafa] overflow-hidden"><img src={x.url} alt={`${o.title} sample ${i + 1}`} className="w-full h-auto" loading="lazy" /></a>
                  ) : x.url ? (
                    <a key={i} href={x.url} target="_blank" rel="noreferrer" className="block border border-black/[0.06] p-5 text-[14px] text-[#FA008C] underline underline-offset-2">Open sample {i + 1}{x.type ? ` (${x.type})` : ""}</a>
                  ) : (
                    <pre key={i} className="border border-black/[0.06] bg-[#fafafa] p-5 text-[13px] text-[#333] whitespace-pre-wrap">{x.text}</pre>
                  ),
                )}
              </div>
            </section>
          )}

          <section className="mt-16 bg-black text-white rounded-2xl p-10 text-center">
            <h2 className="text-[26px] md:text-[32px] font-normal tracking-[-0.5px] mb-3">Run this with {c.name}</h2>
            <p className="text-[15px] text-white/70 mb-6">{c.credits ? `${c.credits} credits per run. ` : ""}Free credits on every new seat.</p>
            <a href={SIGNUP} className="inline-flex items-center gap-2 text-[14px] font-medium bg-white text-black px-6 py-3 rounded-full">Create a free account</a>
          </section>
        </div>
      </main>
      <Footer product="masumi" />
    </>
  );
}
