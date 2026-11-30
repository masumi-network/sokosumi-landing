"use client";
// llms.txt checker client, ported from assets/llms-txt.js: outline, link
// table and raw source views, plus the report list.
import { useEffect, useState } from "react";
import { useEmailGate } from "../EmailGate";
import { CheckReport, Source, Tabs, UrlBar, getJson, normalise, type Check } from "../Checks";
import { cardCls } from "../ui";

type Link = { name: string; url: string; note: string | null; line: number; ok: boolean; status: number | null; reason: string | null };
type Report = {
  origin: string; finalUrl: string; found: boolean; checks: Check[]; links: Link[]; linkTotal?: number; text?: string;
  parsed: { title: string | null; summary: string | null; details: string[]; sections: { name: string; count: number }[] };
};

const tag = "shrink-0 w-12 text-(length:--text-xs) text-(--color-ink-3)";
const missing = "text-(length:--text-sm) text-(--color-ink-3) italic";

function Outline({ data }: { data: Report }) {
  const p = data.parsed;
  if (!data.found) return <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]"><strong className="text-(--color-ink) block">No llms.txt here yet.</strong>{data.origin}/llms.txt returned 404. The starter below is a valid file you can put at that address.</p>;
  return (
    <div className="space-y-3 text-(length:--text-sm)">
      <div className="flex gap-3"><span className={tag}>H1</span>{p.title ? <strong className="text-(--color-ink)">{p.title}</strong> : <em className={missing}>missing — this is the one required part</em>}</div>
      <div className="flex gap-3"><span className={tag}>&gt;</span>{p.summary ? <span className="text-(--color-ink-3)">{p.summary}</span> : <em className={missing}>no summary blockquote</em>}</div>
      {p.details.length > 0 && <div className="flex gap-3"><span className={tag}>Text</span><span className="text-(--color-ink-3)">{p.details.slice(0, 3).join(" ").slice(0, 300)}{p.details.length > 3 ? " …" : ""}</span></div>}
      <div className="flex gap-3"><span className={tag}>H2</span>
        {p.sections.length ? <span className="flex flex-wrap gap-2">{p.sections.map((s) => <span key={s.name} className="bg-(--color-fill) rounded-(--radius-pill) px-3 py-1 text-(length:--text-xs)">{s.name} <b>{s.count}</b></span>)}</span> : <em className={missing}>no sections</em>}
      </div>
    </div>
  );
}

function Links({ data }: { data: Report }) {
  if (!data.links.length) return <p className="text-(length:--text-sm) text-(--color-ink-3)"><strong className="text-(--color-ink) block">No links to check.</strong>The file has no file-list entries.</p>;
  const total = data.linkTotal || data.links.length;
  return (
    <div>
      <p className="text-(length:--text-xs) text-(--color-ink-3) mb-3">{total > data.links.length ? `Checked the first ${data.links.length} of ${total} links.` : `Checked all ${data.links.length} links in the file.`}</p>
      <div className="border-t border-(--color-rule)">
        {data.links.map((l, i) => (
          <div key={i} className="flex gap-3 py-3 border-b border-(--color-rule) text-(length:--text-sm)">
            <span className={`shrink-0 w-14 text-(length:--text-xs) ${l.ok ? "text-(--color-ink-3)" : "text-(--color-ink)"}`}>{l.ok ? String(l.status || 200) : l.status ? String(l.status) : l.reason || "failed"}</span>
            <div className="min-w-0 flex-1">
              <strong className="text-(--color-ink) block truncate">{l.name || l.url}</strong>
              <a href={l.url} rel="noopener noreferrer nofollow" target="_blank" className="text-(length:--text-xs) text-(--color-ink-3) underline underline-offset-2 hover:opacity-70 break-all">{l.url}</a>
              {l.note && <span className="block text-(length:--text-xs) text-(--color-ink-3)">{l.note}</span>}
            </div>
            <span className="shrink-0 text-(length:--text-xs) text-(--color-ink-3)">L{l.line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Checker() {
  const { gate, dialog } = useEmailGate("llms-txt");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<Report | null>(null);
  const [tab, setTab] = useState("outline");

  function run(raw: string) {
    const url = normalise(raw);
    if (!url) return;
    gate(async () => {
      setValue(url.replace(/^https?:\/\//, ""));
      setError("");
      setData(null);
      setBusy(true);
      try {
        const report = await getJson<Report>("/api/llms-check?url=" + encodeURIComponent(url));
        setData(report);
        setTab("outline");
        window.history.replaceState(null, "", "/tools/llms-txt?url=" + encodeURIComponent(report.origin));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    });
  }

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("url");
    if (initial) run(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tabs: [string, string][] = [["outline", "Outline"], ["links", `Links${data ? ` (${data.links.length})` : ""}`], ["source", "Source"]];

  return (
    <div>
      <UrlBar value={value} onChange={setValue} onSubmit={run} busy={busy} error={error} label="Site to check" placeholder="example.com"
        tries={[["https://llmstxt.org", "llmstxt.org"], ["https://docs.anthropic.com", "Anthropic docs"], ["https://www.sokosumi.com", "Sokosumi"]]} />
      {busy && <p className="mt-6 text-(length:--text-sm) text-(--color-ink-3)">Fetching the file and following its links…</p>}
      {data && (
        <section aria-label="Results" className="mt-8">
          <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6 break-all"><strong className="text-(--color-ink) block">{data.parsed.title || data.origin}</strong>{data.finalUrl}{data.found ? "" : " · not found"}</p>
          <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
            <div className={cardCls}>
              <Tabs tabs={tabs} active={tab} onChange={setTab} />
              {tab === "outline" && <Outline data={data} />}
              {tab === "links" && <Links data={data} />}
              {tab === "source" && (data.found && data.text ? <Source text={data.text}>{data.text}</Source> : <p className="text-(length:--text-sm) text-(--color-ink-3)"><strong className="text-(--color-ink) block">Nothing to show.</strong>There is no file at this address.</p>)}
            </div>
            <div className={cardCls}><CheckReport checks={data.checks} heading="Report" /></div>
          </div>
        </section>
      )}
      {dialog}
    </div>
  );
}
