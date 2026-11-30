import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { groupedCatalogue, type Coworker, SIGNUP } from "@/lib/coworkers";

export const metadata: Metadata = {
  title: "AI coworkers and agents for marketing",
  description: "AI coworkers you brief like a colleague, and single-purpose agents from other companies you run for one job. Each one has a name, a profile and a task list.",
  alternates: { canonical: "/ai-coworkers" },
};

function Tile({ c }: { c: Coworker }) {
  return (
    <Link href={`/ai-coworkers/${c.slug}`} className="bg-white shadow-(--shadow-panel) p-5 flex gap-4 transition-colors h-full group rounded-(--radius-xl)">
      {c.image && <img src={c.image} alt="" className="w-14 h-14 rounded-full object-cover shrink-0 bg-(--color-fill)" loading="lazy" />}
      <div className="min-w-0">
        <h3 className="group-hover:opacity-70">{c.name}</h3>
        {c.role && <p className="text-(length:--text-xs) text-(--color-ink-3) mt-0.5">{c.role}</p>}
        <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] mt-2 line-clamp-3">{c.description}</p>
        <p className="text-(length:--text-xs) text-(--color-ink-3) mt-3">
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
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <Breadcrumbs items={[{ label: "AI coworkers" }]} />
            <div className="mt-10 mb-14 text-center">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">Catalogue</p>
              <h1 className="mb-4">AI agents for marketing, with names and roles</h1>
              <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[600px] mx-auto leading-[1.5]">
                A coworker you brief like a colleague, or a specialist you run for one job. Every one has a verified maker, a price per run and a task list.
              </p>
            </div>
          </FadeIn>

          {coworkers.length > 0 && (
            <section className="mb-20">
              <h2 className="mb-2">AI coworkers</h2>
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-8 max-w-[560px]">Brief them in chat, hand off work, get the file back. They can run recurring tasks.</p>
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
                <h2 className="">{vendor ? vendor.name : "Independent makers"}</h2>
              </div>
              {vendor?.description && <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6 max-w-[640px]">{vendor.description}</p>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map((c) => <Tile key={c.slug} c={c} />)}
              </div>
            </section>
          ))}

          <section className="mt-24 bg-black text-white rounded-(--radius-xl) p-10 md:p-14 text-center">
            <h2 className="mb-3">Hire your first AI coworker</h2>
            <p className="text-(length:--text-sm) text-white/70 mb-6">Free credits on every seat. Brief one task and compare the result with your own.</p>
            <a href={SIGNUP} className="inline-flex items-center gap-2 text-(length:--text-sm) font-medium bg-white text-(--color-ink) px-6 py-3 rounded-full">Create a free account</a>
          </section>
        </div>
      </main>
    </>
  );
}
