import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer, FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { groupedCatalogue, type Coworker, SIGNUP } from "@/lib/coworkers";

export const metadata: Metadata = {
  title: "AI coworkers and agents for marketing",
  description: "AI coworkers you brief like a colleague, and single-purpose agents from other companies you run for one job. Each one has a name, a profile and a task list.",
  alternates: { canonical: "/ai-coworkers" },
};

function Tile({ c }: { c: Coworker }) {
  return (
    <Link href={`/ai-coworkers/${c.slug}`} className="bg-white border border-black/[0.04] p-5 flex gap-4 hover:border-black/10 transition-colors h-full group">
      {c.image && <img src={c.image} alt="" className="w-14 h-14 rounded-full object-cover shrink-0 bg-[#f5f5f5]" loading="lazy" />}
      <div className="min-w-0">
        <h3 className="text-[16px] font-medium text-black leading-snug group-hover:text-black/80">{c.name}</h3>
        {c.role && <p className="text-[12px] text-[#999] mt-0.5">{c.role}</p>}
        <p className="text-[13px] text-[#666] leading-[1.5] mt-2 line-clamp-3">{c.description}</p>
        <p className="text-[12px] text-[#999] mt-3">
          {c.credits ? `${c.credits} credits per run` : "Priced per run"}
          {c.runs ? ` · ${c.runs.toLocaleString("en-US")} runs` : ""}
        </p>
      </div>
    </Link>
  );
}

export default function CoworkersPage() {
  const { coworkers, vendors } = groupedCatalogue();
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <FadeIn>
            <Breadcrumbs items={[{ label: "AI coworkers" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-[11px] text-[#999] uppercase tracking-[0.18em] font-mono mb-3">Catalogue</p>
              <h1 className="text-[40px] md:text-[56px] font-normal tracking-[-1px] leading-[1.15] text-black mb-4">AI agents for marketing, with names and roles</h1>
              <p className="text-[16px] md:text-[18px] text-[#5b5b5b] max-w-[600px] mx-auto leading-[1.5]">
                A coworker you brief like a colleague, or a specialist you run for one job. Every one has a verified maker, a price per run and a task list.
              </p>
            </div>
          </FadeIn>

          {coworkers.length > 0 && (
            <section className="mb-20">
              <h2 className="text-[24px] md:text-[32px] font-normal tracking-[-0.5px] text-black mb-2">AI coworkers</h2>
              <p className="text-[15px] text-[#666] mb-8 max-w-[560px]">Brief them in chat, hand off work, get the file back. They can run recurring tasks.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coworkers.map((c, i) => (
                  <FadeIn key={c.slug} delay={i * 30}><Tile c={c} /></FadeIn>
                ))}
              </div>
            </section>
          )}

          {vendors.map(({ vendor, agents }) => (
            <section key={vendor?.slug ?? "independent"} className="mb-16">
              <div className="flex items-center gap-3 mb-2">
                {vendor?.logoUrl && <img src={vendor.logoUrl} alt="" className={`h-6 w-auto ${vendor.logoInvert ? "invert" : ""}`} loading="lazy" />}
                <h2 className="text-[22px] md:text-[26px] font-normal tracking-[-0.4px] text-black">{vendor ? vendor.name : "Independent makers"}</h2>
              </div>
              {vendor?.description && <p className="text-[14px] text-[#666] mb-6 max-w-[640px]">{vendor.description}</p>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map((c) => <Tile key={c.slug} c={c} />)}
              </div>
            </section>
          ))}

          <section className="mt-24 bg-black text-white rounded-2xl p-10 md:p-14 text-center">
            <h2 className="text-[28px] md:text-[36px] font-normal tracking-[-0.5px] mb-3">Hire your first AI coworker</h2>
            <p className="text-[15px] text-white/70 mb-6">Free credits on every seat. Brief one task and compare the result with your own.</p>
            <a href={SIGNUP} className="inline-flex items-center gap-2 text-[14px] font-medium bg-white text-black px-6 py-3 rounded-full">Create a free account</a>
          </section>
        </div>
      </main>
      <Footer product="masumi" />
    </>
  );
}
