import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { loadCollection } from "@/lib/cms-files";
import { SIGNUP, type Offer } from "@/lib/coworkers";
import { getRequestLocale } from "@/lib/request-locale";
import { categoryLabel, COMMON, fill, longDate, numberFormat, tr, truncate, type Cw } from "@/app/tasks/catalogue";
import { getVendorRow, VendorLogo, type VendorRow } from "../vendors";

type Props = { params: Promise<{ slug: string }> };

const S = {
  ...COMMON,
  eyebrow: { en: "Vendor on Sokosumi", de: "Anbieter auf Sokosumi" },
  kindBoth: { en: "AI coworkers & agents", de: "KI-Mitarbeiter & KI-Agenten" },
  kindCoworkers: { en: "AI Coworkers", de: "KI-Mitarbeiter" },
  kindAgents: { en: "AI agents", de: "KI-Agenten" },
  titleBoth: { en: "AI Coworkers & Agents", de: "KI-Mitarbeiter und KI-Agenten" },
  titleAgents: { en: "AI Agents", de: "KI-Agenten" },
  titleVendor: { en: "{vendor} | Vendors on Sokosumi", de: "{vendor} | Anbieter auf Sokosumi" },
  aiCoworker1: { en: "{n} AI coworker", de: "{n} KI-Mitarbeiter" },
  aiCoworkerN: { en: "{n} AI coworkers", de: "{n} KI-Mitarbeiter" },
  mAgent1: { en: "{n} marketplace agent", de: "{n} Marktplatz-Agent" },
  mAgentN: { en: "{n} marketplace agents", de: "{n} Marktplatz-Agenten" },
  tTask1: { en: "{n} template task", de: "{n} Template-Task" },
  tTaskN: { en: "{n} template tasks", de: "{n} Template-Tasks" },
  run1: { en: "{n} task run", de: "{n} ausgeführte Aufgabe" },
  runN: { en: "{n} tasks run", de: "{n} ausgeführte Aufgaben" },
  named1: { en: "{n} named AI coworker", de: "einen benannten KI-Mitarbeiter" },
  namedN: { en: "{n} named AI coworkers", de: "{n} benannte KI-Mitarbeiter" },
  specialist1: { en: "{n} specialist AI agent", de: "einen spezialisierten KI-Agenten" },
  specialistN: { en: "{n} specialist AI agents", de: "{n} spezialisierte KI-Agenten" },
  computedSub: {
    en: "{vendor} builds and operates {what} on the Sokosumi marketplace — hire them with one Sokosumi account, free to start.",
    de: "{vendor} entwickelt und betreibt {what} auf dem Sokosumi-Marktplatz. Sie brauchen nur ein Sokosumi-Konto, der Start ist kostenlos.",
  },
  metaHire: {
    en: "Hire {what} built and operated by {vendor} on the Sokosumi marketplace. Free to sign up; credits only go on work you run.",
    de: "Beauftragen Sie {what} von {vendor} über den Sokosumi-Marktplatz. Die Registrierung ist kostenlos; Credits fallen nur für ausgeführte Arbeit an.",
  },
  metaVendor: { en: "{vendor} is a vendor on Sokosumi, the AI coworker marketplace.", de: "{vendor} ist ein Anbieter auf Sokosumi, dem Marktplatz für KI-Mitarbeiter." },
  glance: { en: "{name} at a glance", de: "{name} auf einen Blick" },
  website: { en: "Website", de: "Website" },
  aiCoworkers: { en: "AI coworkers", de: "KI-Mitarbeiter" },
  marketplaceAgents: { en: "Marketplace agents", de: "Marktplatz-Agenten" },
  templateTasks: { en: "Template tasks", de: "Template-Tasks" },
  tasksRun: { en: "Tasks run", de: "Ausgeführte Aufgaben" },
  asOf: { en: "Profile data as of", de: "Profildaten vom" },
  coworkersH: { en: "AI coworkers from {vendor}", de: "KI-Mitarbeiter von {vendor}" },
  coworkersSub: {
    en: "Named specialists with real roles and public profiles. Brief them like colleagues; most carry ready-to-run work.",
    de: "Benannte Spezialisten mit echten Rollen und öffentlichen Profilen. Briefen Sie sie wie Kolleginnen und Kollegen; die meisten bringen sofort startklare Aufgaben mit.",
  },
  capH: { en: "What {vendor}’s listings can do", de: "Das können die Listings von {vendor}" },
  capSub: {
    en: "{tasks} across {cats}. Open one to see the deliverable; most include a sample of the output.",
    de: "{tasks} in {cats}. Öffnen Sie einen, um das Ergebnis zu sehen; die meisten enthalten ein Beispiel des Outputs.",
  },
  ready1: { en: "{n} ready-to-run template task", de: "{n} sofort startklarer Template-Task" },
  readyN: { en: "{n} ready-to-run template tasks", de: "{n} sofort startklare Template-Tasks" },
  cat1: { en: "{n} category", de: "{n} Kategorie" },
  catN: { en: "{n} categories", de: "{n} Kategorien" },
  more: { en: "+ {n} more", de: "+ {n} weitere" },
  browseAll: { en: "Browse all template tasks", de: "Alle Template-Tasks ansehen" },
  models: { en: "Models", de: "Modelle" },
  hosting: { en: "Hosting", de: "Hosting" },
  stackBoth: { en: "models and hosting regions", de: "Die hinterlegten Modelle und Hosting-Regionen" },
  stackModels: { en: "models", de: "Die hinterlegten Modelle" },
  stackRegions: { en: "hosting regions", de: "Die hinterlegten Hosting-Regionen" },
  stackH: { en: "Models and hosting, stated up front", de: "Modelle und Hosting, offen ausgewiesen" },
  stackSub: { en: "The {what} on file for {vendor}’s listings — visible before you spend a credit.", de: "{what} der Listings von {vendor} – sichtbar, bevor Sie einen Credit ausgeben." },
  agentsH: { en: "{vendor} AI agents on the marketplace", de: "KI-Agenten von {vendor} auf dem Marktplatz" },
  agentsSub1: { en: "{agents} from {vendor}{runs}. It does one job and shows its price in credits before you start.", de: "{agents} von {vendor}{runs}. Er erledigt genau eine Aufgabe und zeigt seinen Preis in Credits, bevor Sie starten." },
  agentsSubN: { en: "{agents} from {vendor}{runs}. Each one does one job and shows its price in credits before you start.", de: "{agents} von {vendor}{runs}. Jeder erledigt genau eine Aufgabe und zeigt seinen Preis in Credits, bevor Sie starten." },
  single1: { en: "{n} single-purpose specialist agent", de: "{n} spezialisierter KI-Agent" },
  singleN: { en: "{n} single-purpose specialist agents", de: "{n} spezialisierte KI-Agenten" },
  withRuns1: { en: ", with {n} task run", de: ", mit einer ausgeführten Aufgabe" },
  withRunsN: { en: ", with {n} tasks run between them", de: ", mit zusammen {n} ausgeführten Aufgaben" },
  runs: { en: "{n} runs", de: "{n} Ausführungen" },
  rated: { en: "rated {r}/5", de: "bewertet mit {r}/5" },
  credits: { en: "{n} credits per run", de: "{n} Credits pro Ausführung" },
  empty: { en: "{vendor} has no listings on Sokosumi yet. In the meantime,", de: "{vendor} hat noch keine Listings auf Sokosumi. Bis dahin:" },
  ctaCoworkers: { en: "Put {vendor}’s AI coworkers to work", de: "Lassen Sie die KI-Mitarbeiter von {vendor} für sich arbeiten" },
  ctaAgents: { en: "Run {vendor}’s AI agents on Sokosumi", de: "Starten Sie die KI-Agenten von {vendor} auf Sokosumi" },
  ctaSub: { en: "One free account reaches every vendor on the marketplace. Each seat includes monthly credits.", de: "Mit einem kostenlosen Konto erreichen Sie alle Anbieter auf dem Marktplatz. Jeder Seat enthält monatliche Credits." },
};
type Str = { [K in keyof typeof S]: string };

export function generateStaticParams() {
  return loadCollection("vendors", "en").map((v) => ({ slug: String(v.slug) }));
}

const n = (count: number, one: string, many: string) => fill(count === 1 ? one : many, { n: count });
const whatOf = (v: VendorRow, s: Str) =>
  [v.curated.length ? n(v.curated.length, s.named1, s.namedN) : "", v.agents.length ? n(v.agents.length, s.specialist1, s.specialistN) : ""].filter(Boolean).join(s.and);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = getVendorRow(slug);
  if (!v) return { title: "Not found" };
  const s = tr(S);
  const kinds = v.curated.length && v.agents.length ? s.titleBoth : v.curated.length ? s.kindCoworkers : v.agents.length ? s.titleAgents : "";
  const what = whatOf(v, s);
  return {
    title: kinds ? `${v.name} ${kinds}` : fill(s.titleVendor, { vendor: v.name }),
    description: v.description ? truncate(v.description, 155) : what ? truncate(fill(s.metaHire, { what, vendor: v.name }), 155) : fill(s.metaVendor, { vendor: v.name }),
    alternates: { canonical: `/vendors/${v.slug}` },
  };
}

function CoworkerCard({ c, taskCount, s }: { c: Cw; taskCount: number; s: Str }) {
  const chips = [...(c.profileLlm || []).slice(0, 2), taskCount ? n(taskCount, s.tTask1, s.tTaskN) : ""].filter(Boolean);
  return (
    <Link href={`/ai-coworkers/${c.slug}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
      <div className="flex items-center gap-4">
        {c.image && <img src={c.image} alt="" className="w-14 h-14 rounded-full object-cover bg-(--color-fill) shrink-0" loading="lazy" />}
        <div className="min-w-0">
          <h3 className="group-hover:opacity-70">{c.name}</h3>
          {c.role && <p className="text-(length:--text-xs) text-(--color-ink-3) mt-0.5">{c.role}</p>}
        </div>
      </div>
      <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-3 flex-1">{c.seoDescription || truncate(c.description, 170)}</p>
      {chips.length > 0 && (
        <p className="flex flex-wrap gap-2 mt-4">
          {chips.map((chip) => <span key={chip} className="bg-(--color-fill) rounded-full px-3 py-1 text-(length:--text-xs) text-(--color-ink-3)">{chip}</span>)}
        </p>
      )}
    </Link>
  );
}

function AgentRow({ c, s, nf }: { c: Cw; s: Str; nf: string }) {
  const stats = [
    c.runs ? fill(s.runs, { n: c.runs.toLocaleString(nf) }) : "",
    c.rating && c.ratingCount ? fill(s.rated, { r: c.rating.toLocaleString(nf, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }) : "",
    c.credits ? fill(s.credits, { n: c.credits.toLocaleString(nf) }) : "",
  ].filter(Boolean);
  return (
    <Link href={`/ai-coworkers/${c.slug}`} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex gap-4 h-full group">
      {c.image && <img src={c.image} alt="" className="w-11 h-11 rounded-full object-contain p-1 bg-(--color-fill) shrink-0" loading="lazy" />}
      <div className="min-w-0 flex-1">
        <h3 className="group-hover:opacity-70">{c.name}</h3>
        <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2">{truncate(c.seoDescription || c.description, 160)}</p>
        {stats.length > 0 && <p className="text-(length:--text-xs) text-(--color-ink-3) mt-3">{stats.join(" · ")}</p>}
      </div>
      <span className="text-(length:--text-xs) text-(--color-ink) self-center">{s.view} →</span>
    </Link>
  );
}

export default async function VendorPage({ params }: Props) {
  const { slug } = await params;
  const v = getVendorRow(slug);
  if (!v) notFound();
  const locale = getRequestLocale();
  const s = tr(S, locale);
  const nf = numberFormat(locale);
  const { curated, agents, offers, models, regions, totalRuns } = v;
  const kinds = curated.length && agents.length ? s.kindBoth : curated.length ? s.kindCoworkers : agents.length ? s.kindAgents : "";
  const strip = (str: string) => str.replace(/^[\d.,]+\s*/, "");
  const facts: [number | string, string][] = [];
  if (curated.length) facts.push([curated.length, strip(n(curated.length, s.aiCoworker1, s.aiCoworkerN))]);
  if (agents.length) facts.push([agents.length, strip(n(agents.length, s.mAgent1, s.mAgentN))]);
  if (offers.length) facts.push([offers.length, strip(n(offers.length, s.tTask1, s.tTaskN))]);
  if (totalRuns) facts.push([totalRuns.toLocaleString(nf), strip(n(totalRuns, s.run1, s.runN))]);
  const what = whatOf(v, s);
  const sub = v.description || (what ? fill(s.computedSub, { vendor: v.name, what }) : "");
  const site = v.website ? { href: /^https?:\/\//.test(v.website) ? v.website : `https://${v.website}`, label: v.website.replace(/^https?:\/\//, "").replace(/\/$/, "") } : null;

  const byCat = new Map<string, { o: Offer; c: Cw }[]>();
  for (const hit of offers) {
    const key = hit.o.category || "Other";
    byCat.set(key, [...(byCat.get(key) || []), hit]);
  }
  const cats = [...byCat.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const taskCountOf = (c: Cw) => offers.filter((h) => h.c.slug === c.slug).length;
  const stackWhat = models.length && regions.length ? s.stackBoth : models.length ? s.stackModels : s.stackRegions;

  const glance: [string, React.ReactNode][] = [[s.type, s.eyebrow]];
  if (site) glance.push([s.website, <a key="w" href={site.href} rel="noreferrer" className="underline underline-offset-2 hover:opacity-70">{site.label}</a>]);
  if (curated.length) glance.push([s.aiCoworkers, String(curated.length)]);
  if (agents.length) glance.push([s.marketplaceAgents, String(agents.length)]);
  if (offers.length) glance.push([s.templateTasks, String(offers.length)]);
  if (totalRuns) glance.push([s.tasksRun, totalRuns.toLocaleString(nf)]);
  glance.push([s.marketplace, <Link key="m" href="/" className="underline underline-offset-2 hover:opacity-70">Sokosumi</Link>]);
  const synced = v.syncedAt || v.updatedAt;
  if (synced) glance.push([s.asOf, <time key="t" dateTime={synced.slice(0, 10)}>{longDate(synced, locale)}</time>]);

  const hasListings = curated.length + agents.length > 0;
  const ld = [
    { "@context": "https://schema.org", "@type": "Organization", "@id": `https://www.masumi.network/vendors/${v.slug}#org`, name: v.name, url: v.website || undefined, description: v.description || undefined, logo: v.logo?.url || v.logoUrl || undefined },
    { "@context": "https://schema.org", "@type": "ItemList", name: fill(s.coworkersH, { vendor: v.name }), itemListElement: [...curated, ...agents].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `https://www.masumi.network/ai-coworkers/${c.slug}` })) },
  ];

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: s.vendors, href: "/vendors" }, { label: v.name }]} />
          <header className="mt-10 mb-14 max-w-[720px]">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{s.eyebrow}{kinds ? ` · ${kinds}` : ""}</p>
            <VendorLogo v={v} className="h-8 mb-4" />
            <h1 className="mb-4">{v.name}</h1>
            {sub && <p className="text-(length:--text-lead) text-(--color-ink-3) leading-[1.5]">{sub}</p>}
            {facts.length > 0 && (
              <p className="text-(length:--text-sm) text-(--color-ink-3) mt-6 flex flex-wrap gap-x-5 gap-y-1">
                {facts.map(([num, label]) => <span key={label}><span className="text-(--color-ink)">{num}</span> {label}</span>)}
              </p>
            )}
            {site && <p className="mt-4 text-(length:--text-sm)"><a href={site.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:opacity-70">{site.label}</a></p>}
          </header>
        </FadeIn>

        <section className="mb-16">
          <h2 className="mb-5">{fill(s.glance, { name: v.name })}</h2>
          <dl className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 grid grid-cols-1 sm:grid-cols-[max-content_1fr] gap-x-8 gap-y-3 text-(length:--text-sm)">
            {glance.map(([k, val]) => (
              <div key={k} className="contents"><dt className="text-(--color-ink-3)">{k}</dt><dd className="text-(--color-ink)">{val}</dd></div>
            ))}
          </dl>
        </section>

        {curated.length > 0 && (
          <section className="mb-16">
            <h2 className="mb-2">{fill(s.coworkersH, { vendor: v.name })}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-8 max-w-[640px]">{s.coworkersSub}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {curated.map((c, i) => <FadeIn key={c.slug} delay={i * 40}><CoworkerCard c={c} taskCount={taskCountOf(c)} s={s} /></FadeIn>)}
            </div>
          </section>
        )}

        {cats.length > 0 && (
          <section className="mb-16">
            <h2 className="mb-2">{fill(s.capH, { vendor: v.name })}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-8 max-w-[640px]">
              {fill(s.capSub, { tasks: n(offers.length, s.ready1, s.readyN), cats: n(cats.length, s.cat1, s.catN) })}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cats.map(([cat, list], i) => (
                <FadeIn key={cat} delay={i * 40} className="h-full">
                  <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 h-full">
                    <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{categoryLabel(cat, locale)} <span className="text-(--color-ink)">{list.length}</span></p>
                    <ul className="flex flex-col gap-3">
                      {list.slice(0, 4).map(({ o, c }) => (
                        <li key={o.slug}>
                          <Link href={`/ai-coworkers/${c.slug}/tasks/${o.slug}`} className="text-(length:--text-sm) text-(--color-ink) hover:opacity-70 block">
                            {o.title} <span className="text-(--color-ink-3) text-(length:--text-xs)">{c.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {list.length > 4 && <p className="text-(length:--text-xs) text-(--color-ink-3) mt-3">{fill(s.more, { n: list.length - 4 })}</p>}
                  </div>
                </FadeIn>
              ))}
            </div>
            <Link href="/tasks" className="btn btn--quiet mt-6">{s.browseAll} →</Link>
          </section>
        )}

        {(models.length > 0 || regions.length > 0) && (
          <section className="mb-16">
            <h2 className="mb-2">{s.stackH}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6 max-w-[640px]">{fill(s.stackSub, { what: stackWhat, vendor: v.name })}</p>
            <dl className="flex flex-col gap-3 text-(length:--text-sm)">
              {[[s.models, models], [s.hosting, regions]].filter(([, list]) => list.length).map(([label, list]) => (
                <div key={label as string} className="flex flex-wrap items-center gap-2">
                  <dt className="text-(--color-ink-3) w-24">{label as string}</dt>
                  {(list as string[]).map((x) => <dd key={x} className="bg-(--color-fill) rounded-full px-3 py-1 text-(length:--text-xs) text-(--color-ink)">{x}</dd>)}
                </div>
              ))}
            </dl>
          </section>
        )}

        {agents.length > 0 && (
          <section className="mb-16">
            <h2 className="mb-2">{fill(s.agentsH, { vendor: v.name })}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-8 max-w-[640px]">
              {fill(agents.length === 1 ? s.agentsSub1 : s.agentsSubN, {
                agents: n(agents.length, s.single1, s.singleN),
                vendor: v.name,
                runs: totalRuns ? fill(totalRuns === 1 ? s.withRuns1 : s.withRunsN, { n: totalRuns.toLocaleString(nf) }) : "",
              })}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agents.map((c, i) => <FadeIn key={c.slug} delay={i * 40}><AgentRow c={c} s={s} nf={nf} /></FadeIn>)}
            </div>
          </section>
        )}

        {!hasListings && (
          <p className="text-(length:--text-sm) text-(--color-ink-3)">
            {fill(s.empty, { vendor: v.name })} <Link href="/ai-coworkers" className="underline underline-offset-2 hover:opacity-70">{s.meetCoworkers}</Link>.
          </p>
        )}

        <section className="mt-24 bg-black text-white rounded-(--radius-xl) px-8 py-14 text-center">
          <h2 className="mb-3">{fill(curated.length ? s.ctaCoworkers : s.ctaAgents, { vendor: v.name })}</h2>
          <p className="text-(length:--text-sm) text-white/70 mb-6 max-w-[520px] mx-auto">{s.ctaSub}</p>
          <a href={SIGNUP} className="inline-flex items-center gap-2 text-(length:--text-sm) font-medium bg-white text-(--color-ink) px-6 py-3 rounded-full hover:opacity-70">{s.startFree}</a>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
