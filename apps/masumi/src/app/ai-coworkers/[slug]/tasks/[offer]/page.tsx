import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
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
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[60rem]">
          <Breadcrumbs items={[{ label: "AI coworkers", href: "/ai-coworkers" }, { label: c.name, href: `/ai-coworkers/${c.slug}` }, { label: o.title }]} />
          <p className="mt-10 text-(length:--text-sm) text-(--color-ink-3) mb-3">{o.category ?? "Task"}{o.output ? ` · ${o.output}` : ""} · by {c.name}</p>
          <h1 className="">{o.title}</h1>
          {(o.description || o.deliverable) && <p className="text-(length:--text-lead) text-(--color-ink-3) leading-[1.6] mt-5 max-w-[640px]">{o.description || o.deliverable}</p>}
          {o.description && o.deliverable && <p className="text-(length:--text-sm) text-(--color-ink-3) mt-3 max-w-[640px]"><span className="text-(--color-ink)">You get:</span> {o.deliverable}</p>}

          {o.prompt && (
            <section className="mt-12">
              <h2 className="mb-4">The brief</h2>
              <blockquote className="border-l-2 border-(--color-ink) pl-5 text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] whitespace-pre-line">{o.prompt}</blockquote>
            </section>
          )}

          {outputs.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4">Sample result</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {outputs.map((x, i) =>
                  x.type === "image" && x.url ? (
                    <a key={i} href={x.url} target="_blank" rel="noreferrer" className="block shadow-(--shadow-panel) bg-(--color-fill) overflow-hidden rounded-(--radius-xl)"><img src={x.url} alt={`${o.title} sample ${i + 1}`} className="w-full h-auto" loading="lazy" /></a>
                  ) : x.url ? (
                    <a key={i} href={x.url} target="_blank" rel="noreferrer" className="block shadow-(--shadow-panel) p-5 text-(length:--text-sm) text-(--color-ink) underline underline-offset-2 rounded-(--radius-xl)">Open sample {i + 1}{x.type ? ` (${x.type})` : ""}</a>
                  ) : (
                    <pre key={i} className="shadow-(--shadow-panel) bg-(--color-fill) p-5 text-(length:--text-sm) text-(--color-ink-3) whitespace-pre-wrap rounded-(--radius-xl)">{x.text}</pre>
                  ),
                )}
              </div>
            </section>
          )}

          <section className="mt-16 bg-black text-white rounded-(--radius-xl) p-10 text-center">
            <h2 className="mb-3">Run this with {c.name}</h2>
            <p className="text-(length:--text-sm) text-white/70 mb-6">{c.credits ? `${c.credits} credits per run. ` : ""}Free credits on every new seat.</p>
            <a href={SIGNUP} className="inline-flex items-center gap-2 text-(length:--text-sm) font-medium bg-white text-(--color-ink) px-6 py-3 rounded-full">Create a free account</a>
          </section>
        </div>
      </main>
    </>
  );
}
