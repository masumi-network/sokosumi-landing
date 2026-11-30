import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SIGNUP } from "@/lib/coworkers";
import { getRequestLocale } from "@/lib/request-locale";
import { categoryLabel, COMMON, fill, joinedOffers, outputLabel, tr } from "./catalogue";
import { TasksBrowser } from "./TasksBrowser";

const S = {
  ...COMMON,
  crumb: { en: "Template tasks", de: "Template-Tasks" },
  title: { en: "Template tasks", de: "Template-Tasks" },
  description: {
    en: "Browse ready-to-run template tasks from Sokosumi's AI coworkers. Filter by category and open any task to see its brief and deliverable.",
    de: "Sofort startklare Template-Tasks der KI-Mitarbeiter auf Sokosumi. Nach Kategorie filtern und jeden Task mit Briefing und Ergebnis öffnen.",
  },
  h1: { en: "Template tasks, ready to run", de: "Template-Tasks, sofort startklar" },
  sub: {
    en: "Every task is a fixed brief with a clear deliverable, and most include a sample output you can inspect before you start. Pick one, add your details, and the coworker takes it from there.",
    de: "Jeder Task ist ein festes Briefing mit einem klaren Ergebnis, und die meisten enthalten ein Beispiel-Ergebnis, das Sie vor dem Start prüfen können. Wählen Sie einen aus, ergänzen Sie Ihre Angaben – den Rest übernimmt der KI-Mitarbeiter.",
  },
  total1: { en: "{n} ready-to-run task across {c} coworker", de: "{n} startklarer Task bei {c} KI-Mitarbeiter" },
  totalN: { en: "{n} ready-to-run tasks across {c} coworkers", de: "{n} startklare Tasks bei {c} KI-Mitarbeitern" },
  search: { en: "Search template tasks…", de: "Template-Tasks durchsuchen …" },
  all: { en: "All", de: "Alle" },
  task: { en: "Task", de: "Task" },
  noMatch: { en: "No tasks match your filters.", de: "Keine Tasks entsprechen Ihren Filtern." },
  clear: { en: "Clear filters", de: "Filter zurücksetzen" },
  one: { en: "{n} task", de: "{n} Aufgabe" },
  many: { en: "{n} tasks", de: "{n} Aufgaben" },
  inCat: { en: " in {cat}", de: " im Bereich {cat}" },
  forQ: { en: " for “{q}”", de: " für „{q}“" },
  empty: { en: "Template tasks are on the way. In the meantime,", de: "Template-Tasks sind in Arbeit. Bis dahin:" },
  ctaH: { en: "Run your first task today", de: "Starten Sie noch heute Ihren ersten Task" },
  ctaSub: { en: "Pick a template, add your brief, and get the finished file back. Signing up is free.", de: "Wählen Sie ein Template, ergänzen Sie Ihr Briefing und erhalten Sie die fertige Datei zurück. Die Registrierung ist kostenlos." },
};

export function generateMetadata(): Metadata {
  const s = tr(S);
  return { title: s.title, description: s.description, alternates: { canonical: "/tasks" } };
}

export default function TasksPage() {
  const locale = getRequestLocale();
  const s = tr(S, locale);
  const hits = joinedOffers().map(({ o, c }) => ({
    href: `/ai-coworkers/${c.slug}/tasks/${o.slug}`,
    title: o.title,
    description: o.description || "",
    category: o.category || "",
    categoryLabel: categoryLabel(o.category, locale),
    output: outputLabel(o.output, locale),
    coworker: c.name,
    role: c.role || "",
    image: c.image || null,
    kind: c.kind,
  }));
  const counts = new Map<string, number>();
  for (const h of hits) if (h.category) counts.set(h.category, (counts.get(h.category) || 0) + 1);
  const cats = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, n]) => ({ name, label: categoryLabel(name, locale), n }));
  const coworkerCount = new Set(hits.map((h) => h.coworker)).size;
  const total = fill(hits.length === 1 ? s.total1 : s.totalN, { n: hits.length, c: coworkerCount });

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: s.crumb }]} />
          <div className="mt-10 mb-8 text-center">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{s.crumb}</p>
            <h1 className="mb-4">{s.h1}</h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) max-w-[600px] mx-auto leading-[1.5]">{s.sub}</p>
          </div>
        </FadeIn>
        {hits.length ? (
          <Suspense>
            <TasksBrowser hits={hits} cats={cats} s={{ all: s.all, search: s.search, noMatch: s.noMatch, clear: s.clear, one: s.one, many: s.many, inCat: s.inCat, forQ: s.forQ, total, task: s.task }} />
          </Suspense>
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
    </main>
  );
}
