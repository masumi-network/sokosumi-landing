import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SIGNUP } from "@/lib/coworkers";
import { getRequestLocale } from "@/lib/request-locale";
import { COMMON, fill, tr, truncate } from "@/app/tasks/catalogue";
import { VendorLogo, vendorRows, type VendorRow } from "./vendors";

const S = {
  ...COMMON,
  title: { en: "AI Coworker & Agent Vendors", de: "Anbieter von KI-Mitarbeitern und KI-Agenten" },
  description: {
    en: "Meet the vendors behind Sokosumi's AI coworkers and agents: the teams that build them, operate them, and stand behind their work.",
    de: "Die Anbieter hinter den KI-Mitarbeitern und KI-Agenten auf Sokosumi: die Teams, die sie entwickeln, betreiben und für ihre Arbeit einstehen.",
  },
  h1: { en: "The vendors behind the AI coworkers", de: "Die Anbieter hinter den KI-Mitarbeitern" },
  sub: {
    en: "Every AI coworker and agent on Sokosumi is built and operated by a vendor: a team that ships it, keeps it running, and stands behind its work. Pick a vendor to see who they ship, what their listings can do, and the models and hosting on file.",
    de: "Jeder KI-Mitarbeiter und KI-Agent auf Sokosumi wird von einem Anbieter entwickelt und betrieben. Auf der Anbieterseite sehen Sie dessen Listings, Funktionen sowie Angaben zu Modellen und Hosting.",
  },
  aiCoworkers: { en: "AI Coworkers", de: "KI-Mitarbeiter" },
  marketplaceAgents: { en: "marketplace agents", de: "Marktplatz-Agenten" },
  coworker1: { en: "{n} coworker", de: "{n} KI-Mitarbeiter" },
  coworkerN: { en: "{n} coworkers", de: "{n} KI-Mitarbeiter" },
  agent1: { en: "{n} agent", de: "{n} KI-Agent" },
  agentN: { en: "{n} agents", de: "{n} KI-Agenten" },
  aiCoworker1: { en: "{n} AI coworker", de: "{n} KI-Mitarbeiter" },
  aiCoworkerN: { en: "{n} AI coworkers", de: "{n} KI-Mitarbeiter" },
  specialist1: { en: "{n} specialist AI agent", de: "einen spezialisierten KI-Agenten" },
  specialistN: { en: "{n} specialist AI agents", de: "{n} spezialisierte KI-Agenten" },
  builds: { en: "Builds and operates {what}{tasks} on Sokosumi.", de: "Entwickelt und betreibt {what}{tasks} auf Sokosumi." },
  withTasks: { en: ", with {n} ready-to-run template tasks", de: ", mit {n} sofort startklaren Template-Tasks" },
  empty: { en: "Vendor profiles are on the way. In the meantime,", de: "Anbieterprofile sind in Arbeit. Bis dahin:" },
  ctaH: { en: "Hire from any of them, in one place", de: "Alle Anbieter über ein Konto nutzen" },
  ctaSub: { en: "One account, one credit balance, every vendor on the marketplace. Signing up is free.", de: "Ein Konto, ein Credit-Guthaben, jeder Anbieter auf dem Marktplatz. Die Registrierung ist kostenlos." },
};

export function generateMetadata(): Metadata {
  const s = tr(S);
  return { title: s.title, description: s.description, alternates: { canonical: "/vendors" } };
}

function Row({ v, s }: { v: VendorRow; s: { [K in keyof typeof S]: string } }) {
  const n = (count: number, one: string, many: string) => fill(count === 1 ? one : many, { n: count });
  const label = [v.curated.length ? n(v.curated.length, s.coworker1, s.coworkerN) : "", v.agents.length ? n(v.agents.length, s.agent1, s.agentN) : ""].filter(Boolean).join(" · ") || s.view;
  const what = [v.curated.length ? n(v.curated.length, s.aiCoworker1, s.aiCoworkerN) : "", v.agents.length ? n(v.agents.length, s.specialist1, s.specialistN) : ""].filter(Boolean).join(s.and);
  const desc = v.description ? truncate(v.description, 160) : fill(s.builds, { what, tasks: v.offers.length ? fill(s.withTasks, { n: v.offers.length }) : "" });
  return (
    <Link href={`/vendors/${v.slug}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
      <div className="flex items-center gap-3">
        <VendorLogo v={v} />
        <h3 className="group-hover:opacity-70">{v.name}</h3>
      </div>
      <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-3 flex-1">{desc}</p>
      <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{label} →</span>
    </Link>
  );
}

export default function VendorsPage() {
  const s = tr(S, getRequestLocale());
  const rows = vendorRows();
  const curated = rows.reduce((t, v) => t + v.curated.length, 0);
  const agents = rows.reduce((t, v) => t + v.agents.length, 0);
  const facts = [rows.length && `${rows.length} ${s.vendors}`, curated && `${curated} ${s.aiCoworkers}`, agents && `${agents} ${s.marketplaceAgents}`].filter(Boolean);
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: s.title, itemListElement: rows.map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.name, url: `https://www.masumi.network/vendors/${v.slug}` })) };
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: s.vendors }]} />
          <div className="mt-10 mb-14 text-center">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{s.vendors}</p>
            <h1 className="mb-4">{s.h1}</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[640px] mx-auto leading-[1.5]">{s.sub}</p>
            {facts.length > 0 && <p className="text-(length:--text-sm) text-(--color-ink-3) mt-6">{facts.join(" · ")}</p>}
          </div>
        </FadeIn>
        {rows.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map((v, i) => (
              <FadeIn key={v.slug} delay={i * 40}><Row v={v} s={s} /></FadeIn>
            ))}
          </div>
        ) : (
          <p className="text-(length:--text-sm) text-(--color-ink-3) text-center">
            {s.empty} <Link href="/ai-coworkers" className="underline underline-offset-2 hover:opacity-70">{s.meetCoworkers}</Link>.
          </p>
        )}
        <section className="mt-24 bg-black text-white rounded-(--radius-xl) px-8 py-14 text-center">
          <h2 className="mb-3">{s.ctaH}</h2>
          <p className="text-(length:--text-sm) text-white/70 mb-6 max-w-[520px] mx-auto">{s.ctaSub}</p>
          <a href={SIGNUP} className="inline-flex items-center gap-2 text-(length:--text-sm) font-medium bg-white text-(--color-ink) px-6 py-3 rounded-full hover:opacity-70">{s.startFree}</a>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
