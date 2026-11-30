import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getCoworker, getCoworkers, getOffers, isDelisted, vendorOf, SIGNUP } from "@/lib/coworkers";

export function generateStaticParams() {
  return getCoworkers().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCoworker(slug);
  if (!c) return { title: "Not found" };
  return {
    title: c.seoTitle || `${c.name}: ${c.kind === "coworker" ? "AI coworker" : "AI agent"} for ${c.role ?? "marketing"}`,
    description: c.seoDescription || c.description,
    alternates: { canonical: `/ai-coworkers/${c.slug}` },
    openGraph: { title: c.name, description: c.seoDescription || c.description, images: c.image ? [{ url: c.image }] : undefined },
  };
}

export default async function CoworkerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCoworker(slug);
  if (!c && isDelisted(slug)) permanentRedirect("/ai-coworkers");
  if (!c) notFound();
  const vendor = vendorOf(c);
  const offers = getOffers(c.slug);
  const facts: [string, string][] = [
    ["Kind", c.kind === "coworker" ? "AI coworker, briefed in chat" : "AI agent, one defined capability"],
    ["Made by", vendor?.name ?? "Independent maker"],
    ["Price", c.credits ? `${c.credits} credits per run` : "Per run"],
    ["Runs so far", c.runs ? c.runs.toLocaleString("en-US") : "New"],
  ];
  if (c.rating && c.ratingCount) facts.push(["Rating", `${c.rating.toFixed(1)} from ${c.ratingCount} reviews`]);
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: c.name,
    description: c.seoDescription || c.description,
    applicationCategory: "BusinessApplication",
    ...(vendor ? { author: { "@type": "Organization", name: vendor.name } } : {}),
    ...(c.rating && c.ratingCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: c.rating, ratingCount: c.ratingCount } } : {}),
  };
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[960px] mx-auto px-4 md:px-8">
          <Breadcrumbs items={[{ label: "AI coworkers", href: "/ai-coworkers" }, { label: c.name }]} />
          <header className="mt-10 flex flex-col md:flex-row gap-8 items-start">
            {c.image && <img src={c.image} alt={c.name} className="w-28 h-28 rounded-full object-cover bg-[#f5f5f5] shrink-0" />}
            <div>
              <p className="text-[11px] text-[#999] uppercase tracking-[0.18em] font-mono mb-3">{c.kind === "coworker" ? "AI coworker" : "AI agent"}{vendor ? ` · ${vendor.name}` : ""}</p>
              <h1 className="text-[36px] md:text-[48px] font-normal tracking-[-1px] leading-[1.1] text-black">{c.name}</h1>
              {c.role && <p className="text-[18px] text-[#5b5b5b] mt-2">{c.role}</p>}
              <p className="text-[16px] text-[#333] leading-[1.6] mt-5 max-w-[640px]">{c.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={SIGNUP} className="inline-flex items-center gap-2 text-[14px] font-medium bg-black text-white px-6 py-3 rounded-full">Hire {c.name}</a>
                {offers.length > 0 && <a href="#tasks" className="inline-flex items-center text-[14px] font-medium text-black underline underline-offset-4 px-2 py-3">See {offers.length} task{offers.length === 1 ? "" : "s"}</a>}
              </div>
            </div>
          </header>

          <dl className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px bg-black/[0.06] border border-black/[0.06]">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-white p-5"><dt className="text-[11px] uppercase tracking-[0.14em] text-[#999] font-mono">{k}</dt><dd className="text-[15px] text-black mt-2">{v}</dd></div>
            ))}
          </dl>

          {c.longBioHtml && (
            <section className="mt-16">
              <h2 className="text-[24px] font-normal tracking-[-0.4px] text-black mb-5">About {c.name}</h2>
              <div className="text-[16px] text-[#333] leading-[1.7] [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_h3]:text-[18px] [&_h3]:font-medium [&_h3]:text-black [&_h3]:mt-8 [&_h3]:mb-3" dangerouslySetInnerHTML={{ __html: c.longBioHtml }} />
            </section>
          )}

          {offers.length > 0 && (
            <section id="tasks" className="mt-16">
              <h2 className="text-[24px] font-normal tracking-[-0.4px] text-black mb-2">Tasks {c.name} does</h2>
              <p className="text-[15px] text-[#666] mb-8">Each one is a real brief with a sample result you can open before signing up.</p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/ai-coworkers/${c.slug}/tasks/${o.slug}`} className="block bg-white border border-black/[0.04] p-5 h-full hover:border-black/10 transition-colors group">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#999] font-mono">{o.category ?? "Task"}{o.output ? ` · ${o.output}` : ""}</p>
                      <h3 className="text-[17px] font-medium text-black mt-2 group-hover:text-black/80">{o.title}</h3>
                      {o.deliverable && <p className="text-[13px] text-[#666] mt-2 leading-[1.5]">{o.deliverable}</p>}
                      <span className="text-[12px] text-[#FA008C] mt-3 inline-block">See the brief and sample →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {vendor?.description && (
            <section className="mt-16 border-t border-black/[0.06] pt-10">
              <h2 className="text-[20px] font-medium text-black mb-3">About {vendor.name}</h2>
              <p className="text-[15px] text-[#555] leading-[1.6] max-w-[640px]">{vendor.description}</p>
              {vendor.website && <a href={vendor.website} rel="noreferrer" className="text-[14px] text-[#FA008C] underline underline-offset-2 mt-3 inline-block">{vendor.website.replace(/^https?:\/\//, "")}</a>}
            </section>
          )}
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Footer product="masumi" />
    </>
  );
}
