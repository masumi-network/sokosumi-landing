"use client";
// SEO.md generator client, ported from assets/seo-md.js. One POST to
// /api/seo-md; the report view lists the extracted signals, the edit view
// holds the generated file for copy or download.
import { useState, type FormEvent } from "react";
import { useEmailGate } from "../EmailGate";
import { CopyButton, Tabs } from "../Checks";
import { cardCls, inputCls } from "../ui";

type Check = { level: "pass" | "warn" | "fail"; label: string; detail: string };
type Named = { term: string };
// Loose shape: the server owns the fields, the view shows what is present.
type Report = {
  hostname?: string; finalUrl?: string; url?: string; favicon?: string; score: number; pass: number; warn: number; fail: number; checks?: Check[];
  scores?: { overall: number; content: { score: number }; brand: { score: number }; ai: { score: number } };
  title?: string; description?: string; canonical?: string; lang?: string; robotsMeta?: string; viewport?: string;
  og?: Record<string, string>; twitter?: Record<string, string>;
  org?: { name?: string; legalName?: string; foundingDate?: string; location?: string; founders?: string[]; employees?: string } | null;
  social?: { network: string; url: string }[]; headings?: { counts: Record<string, number>; h1: string[] }; wordCount?: number;
  images?: { total: number; missingAlt: number }; links?: { internal: number; external: number; topInternal?: { path: string; anchor?: string; count: number }[] };
  jsonLd?: string[]; sitemaps?: string[]; keywords?: { terms: Named[]; phrases: Named[] }; nav?: { label: string; path: string }[];
  sections?: { label: string }[]; discovery?: { llmsTxt?: { found: boolean }; seoMd?: { found: boolean }; sitemap?: { found: boolean; count: number; isIndex: boolean } };
  entities?: { type: string; name: string }[]; answers?: { q: string; a: string }[]; recommendations?: string[]; seoMd: string;
};

function normalizeUrl(value: string) {
  let input = String(value || "").trim();
  if (!input) throw new Error("Enter the website you want to analyze.");
  if (!/^https?:\/\//i.test(input)) input = "https://" + input;
  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    throw new Error("Enter a complete public website URL, such as https://example.com.");
  }
  if (!/^https?:$/.test(parsed.protocol) || !parsed.hostname) throw new Error("Enter a public website URL that starts with http:// or https://.");
  return parsed.href;
}

type Row = [string, string | number | undefined | null];

function Fields({ title, rows }: { title: string; rows: Row[] }) {
  const present = rows.filter((r) => r[1] !== "" && r[1] !== null && r[1] !== undefined);
  if (!present.length) return null;
  return (
    <section className="mt-6">
      <h3 className="mb-2">{title}</h3>
      <dl className="border-t border-(--color-rule) text-(length:--text-sm)">
        {present.map(([k, v]) => <div key={k} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 py-2 border-b border-(--color-rule)"><dt className="text-(--color-ink-3)">{k}</dt><dd className="text-(--color-ink) break-words">{String(v)}</dd></div>)}
      </dl>
    </section>
  );
}

function List({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="mt-6">
      <h3 className="mb-2">{title}</h3>
      <ol className="list-decimal pl-5 text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] space-y-1">{items.map((it, i) => <li key={i}>{it}</li>)}</ol>
    </section>
  );
}

function Report({ d }: { d: Report }) {
  const sc = d.scores;
  const og = d.og || {}, tw = d.twitter || {}, org = d.org, h = d.headings || { counts: {}, h1: [] }, kw = d.keywords || { terms: [], phrases: [] }, disc = d.discovery || {};
  const outline = Object.keys(h.counts || {}).filter((k) => h.counts[k]).map((k) => `${k}×${h.counts[k]}`).join(" · ");
  return (
    <div>
      <div className="flex items-center gap-5">
        <div className="shrink-0 w-20 h-20 rounded-full bg-(--color-fill) flex flex-col items-center justify-center"><strong className="text-(length:--text-heading) text-(--color-ink) leading-none">{d.score}</strong><small className="text-(length:--text-xs) text-(--color-ink-3)">/ 100</small></div>
        <div><h3>{d.hostname || "SEO report"}</h3><p className="text-(length:--text-xs) text-(--color-ink-3) mt-1">{d.pass} passed · {d.warn} warnings · {d.fail} failing</p></div>
      </div>
      <Fields title="Scores" rows={[["Overall", sc ? `${sc.overall} / 100` : ""], ["SEO", `${d.score} / 100`], ["Content", sc ? `${sc.content.score} / 100` : ""], ["Brand clarity", sc ? `${sc.brand.score} / 100` : ""], ["AI readiness", sc ? `${sc.ai.score} / 100 (proxy)` : ""]]} />
      {d.checks?.length ? (
        <section className="mt-6">
          <h3 className="mb-2">Checklist</h3>
          <ul className="border-t border-(--color-rule)">
            {d.checks.map((c, i) => (
              <li key={i} className="flex gap-3 py-3 border-b border-(--color-rule) text-(length:--text-sm)">
                <span aria-hidden="true" className={`shrink-0 w-6 h-6 rounded-full inline-flex items-center justify-center text-(length:--text-xs) ${c.level === "pass" ? "bg-(--color-fill) text-(--color-ink-3)" : "bg-black text-white"}`}>{c.level === "pass" ? "✓" : c.level === "warn" ? "!" : "✕"}</span>
                <span><strong className="text-(--color-ink) block">{c.label}</strong><small className="text-(length:--text-xs) text-(--color-ink-3)">{c.detail}</small></span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Fields title="Identity" rows={[["Title", d.title], ["Title length", d.title ? `${d.title.length} chars` : ""], ["Meta description", d.description], ["Description length", d.description ? `${d.description.length} chars` : ""], ["Canonical", d.canonical], ["Language", d.lang], ["Robots meta", d.robotsMeta], ["Viewport", d.viewport], ["Favicon", d.favicon]]} />
      <Fields title="Social" rows={[["og:title", og["og:title"]], ["og:description", og["og:description"]], ["og:image", og["og:image"]], ["og:type", og["og:type"]], ["twitter:card", tw["twitter:card"]]]} />
      <Fields title="Brand" rows={[["Brand name", org?.name || og["og:site_name"] || ""], ["Legal name", org?.legalName], ["Founded", org?.foundingDate], ["Location", org?.location], ["Founders", org?.founders?.join(", ")], ["Employees", org?.employees]]} />
      <List title="Social profiles" items={(d.social || []).map((s) => `${s.network}: ${s.url}`)} />
      <Fields title="Structure" rows={[["H1", (h.h1 || []).join(" / ")], ["Heading outline", outline], ["Word count", d.wordCount], ["Images", d.images ? `${d.images.total} (${d.images.missingAlt} missing alt)` : ""], ["Links", d.links ? `${d.links.internal} internal · ${d.links.external} external` : ""], ["Structured data", (d.jsonLd || []).join(", ")], ["Sitemaps", (d.sitemaps || []).join(", ")]]} />
      <Fields title="Keywords" rows={[["Top terms", (kw.terms || []).map((t) => t.term).join(", ")], ["Top phrases", (kw.phrases || []).map((t) => `“${t.term}”`).join(", ")]]} />
      <List title="Important pages" items={(d.links?.topInternal || []).map((p) => `${p.path}${p.anchor ? ` — ${p.anchor}` : ""} (${p.count}×)`)} />
      <List title="Navigation" items={(d.nav || []).map((n) => `${n.label} → ${n.path}`)} />
      <Fields title="Discoverability" rows={[["Sections", (d.sections || []).map((s) => s.label).join(", ")], ["Sitemap", disc.sitemap?.found ? `${disc.sitemap.count}${disc.sitemap.isIndex ? " child sitemaps" : " URLs"}` : ""], ["llms.txt", disc.llmsTxt?.found ? "found" : "not found"], ["SEO.md", disc.seoMd?.found ? "found" : "not found"]]} />
      <List title="Entities" items={(d.entities || []).map((e) => `${e.type}: ${e.name}`)} />
      {d.answers?.length ? <Fields title="Answers" rows={d.answers.map((a) => [a.q, a.a || "—"] as Row)} /> : null}
      <List title="Recommendations" items={d.recommendations} />
    </div>
  );
}

const PHASES = ["Fetching the page…", "Reading titles, meta, Open Graph and structured data…", "Scoring against the checklist and writing SEO.md…"];

export default function Generator() {
  const { gate, dialog } = useEmailGate("seo-md");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState("");
  const [data, setData] = useState<Report | null>(null);
  const [tab, setTab] = useState("report");
  const [file, setFile] = useState("");

  function run(raw: string) {
    gate(async () => {
      setError("");
      setData(null);
      let url: string;
      try {
        url = normalizeUrl(raw);
      } catch (e) {
        return setError((e as Error).message);
      }
      setValue(url);
      setBusy(true);
      // One round-trip; the visible phases advance on a timer to mirror the server.
      setPhase(0);
      const timers = [setTimeout(() => setPhase(1), 1200), setTimeout(() => setPhase(2), 3200)];
      try {
        const res = await fetch("/api/seo-md", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "The analysis service could not complete this request.");
        setData(body);
        setFile(String(body.seoMd || ""));
        setTab("report");
      } catch (e) {
        setError((e as Error).message || "The website could not be analyzed.");
      } finally {
        timers.forEach(clearTimeout);
        setBusy(false);
      }
    });
  }

  function download() {
    const href = URL.createObjectURL(new Blob([file], { type: "text/markdown;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href, download: "SEO.md" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    run(value);
  }

  return (
    <div>
      <form onSubmit={submit} noValidate>
        <div className="flex flex-col sm:flex-row gap-2">
          <label className="sr-only" htmlFor="seoMdUrl">URL</label>
          <input id="seoMdUrl" name="url" type="url" inputMode="url" autoComplete="url" placeholder="https://your-brand.com" value={value} onChange={(e) => setValue(e.target.value)} disabled={busy} className={inputCls} required />
          <button type="submit" className="btn btn--dark" disabled={busy}>{busy ? "Analyzing…" : "Generate"}</button>
        </div>
        <p className="flex flex-wrap items-center gap-2 mt-3 text-(length:--text-xs) text-(--color-ink-3)">
          <span>Try</span>
          {[["https://stripe.com", "Stripe"], ["https://linear.app", "Linear"], ["https://vercel.com", "Vercel"], ["https://notion.so", "Notion"]].map(([u, n]) => <button key={u} type="button" onClick={() => run(u)} className="underline underline-offset-2 hover:opacity-70">{n}</button>)}
        </p>
        {error && <p role="alert" className="mt-3 text-(length:--text-sm) text-(--color-ink)">{error}</p>}
      </form>

      <div className={`${cardCls} mt-6`}>
        {!busy && !data && (
          <div className="text-center py-10">
            <p className="text-(length:--text-sm) text-(--color-ink)">Output will appear here.</p>
            <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.55] max-w-[480px] mx-auto mt-2">Paste a URL to read its title, meta, Open Graph, headings, keywords, important pages and declared entities, score them, and get an SEO.md you can edit, copy or download.</p>
          </div>
        )}
        {busy && (
          <ol aria-live="polite" className="py-6 space-y-2 text-(length:--text-sm)">
            {["Fetching the page", "Reading SEO signals", "Scoring & writing SEO.md"].map((s, i) => <li key={s} className={i <= phase ? "text-(--color-ink)" : "text-(--color-ink-3)"}>{i + 1}. {s}</li>)}
            <li className="text-(length:--text-xs) text-(--color-ink-3) pt-2">{PHASES[phase]}</li>
          </ol>
        )}
        {data && (
          <section aria-label="Result">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-(length:--text-sm) text-(--color-ink-3)">Generated file</p>
                <h2>SEO.md</h2>
                <a href={data.finalUrl || data.url || "#"} target="_blank" rel="noopener noreferrer nofollow" className="text-(length:--text-xs) text-(--color-ink-3) underline underline-offset-2 hover:opacity-70">{data.hostname || "Result"}</a>
              </div>
              <div className="flex gap-2"><CopyButton text={file} /><button type="button" onClick={download} className="btn btn--dark btn--sm">Download</button></div>
            </div>
            <Tabs tabs={[["report", "Report"], ["file", "Edit"]]} active={tab} onChange={setTab} />
            {tab === "report" ? <Report d={data} /> : (
              <div>
                <label htmlFor="seoMdEditor" className="sr-only">SEO.md contents</label>
                <textarea id="seoMdEditor" value={file} onChange={(e) => setFile(e.target.value)} spellCheck={false} className={`${inputCls} min-h-[420px] text-(length:--text-xs)`} />
                <p className="text-(length:--text-xs) text-(--color-ink-3) mt-2">Edit, then copy or download.</p>
              </div>
            )}
            <button type="button" onClick={() => { setData(null); setValue(""); }} className="btn btn--quiet btn--sm mt-6">Analyze another website</button>
          </section>
        )}
      </div>
      {dialog}
    </div>
  );
}
