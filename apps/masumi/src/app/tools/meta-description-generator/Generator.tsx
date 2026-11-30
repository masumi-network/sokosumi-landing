"use client";
// Meta tag generator client, ported from assets/meta-tags.js. Posts to
// /api/meta-tags, measures each option in pixels with a canvas (Google cuts
// titles near 580px at ~20px Arial, descriptions near 990px at ~14px Arial)
// and previews the selected pair as a search result.
import { useState, type FormEvent } from "react";
import { useEmailGate } from "../EmailGate";
import { CopyButton } from "../Checks";
import { cardCls, inputCls, labelCls } from "../ui";

type Result = { titles: string[]; descriptions: string[]; model: string; current: { url: string } | null };
const TITLE_PX = 580, DESC_PX = 990;

// One canvas for the page; created on first use so it never runs on the server.
let ctx: CanvasRenderingContext2D | null | undefined;
function measure(text: string, font: string) {
  if (ctx === undefined) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return 0;
  ctx.font = font;
  return Math.round(ctx.measureText(text).width);
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default function Generator() {
  const { gate, dialog } = useEmailGate("meta-tags");
  const [form, setForm] = useState({ url: "", topic: "", keyword: "", brand: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<Result | null>(null);
  const [sel, setSel] = useState({ title: "", description: "" });

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    let url = form.url.trim();
    const topic = form.topic.trim();
    if (!url && !topic) return setError("Add a page URL, or describe the page.");
    if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
    gate(async () => {
      setBusy(true);
      setData(null);
      try {
        const res = await fetch("/api/meta-tags", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: url || undefined, topic, keyword: form.keyword.trim(), brand: form.brand.trim() }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "The generator did not work. Try again in a moment.");
        setData(body);
        setSel({ title: body.titles[0], description: body.descriptions[0] });
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setBusy(false);
      }
    });
  }

  let host = "your-site.com";
  if (data?.current?.url) {
    try {
      host = new URL(data.current.url).hostname;
    } catch {}
  }
  const html = `<title>${escapeHtml(sel.title)}</title>\n<meta name="description" content="${escapeHtml(sel.description)}" />`;

  function Options({ kind, items }: { kind: "title" | "description"; items: string[] }) {
    const isTitle = kind === "title";
    const limit = isTitle ? TITLE_PX : DESC_PX;
    return (
      <ol className="space-y-2">
        {items.map((text) => {
          const px = measure(text, isTitle ? "20px arial" : "14px arial");
          const over = px > limit;
          const active = sel[kind] === text;
          return (
            <li key={text} className={`flex gap-2 items-start rounded-(--radius-md) border p-3 ${active ? "border-(--color-ink)" : "border-(--color-rule)"}`}>
              <button type="button" onClick={() => setSel({ ...sel, [kind]: text })} className="text-left flex-1 min-w-0">
                <span className="block text-(length:--text-sm) text-(--color-ink) leading-[1.45]">{text}</span>
                <span className="block text-(length:--text-xs) text-(--color-ink-3) mt-1">{text.length} chars · {px}px / {limit}px{over ? " — will be cut" : ""}</span>
              </button>
              <CopyButton text={text} />
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div>
      <form onSubmit={submit} noValidate className={cardCls}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><label htmlFor="mtgUrl" className={labelCls}>Page URL <span>or describe the page below</span></label><input id="mtgUrl" type="text" inputMode="url" autoComplete="url" placeholder="https://your-site.com/pricing" value={form.url} onChange={set("url")} className={inputCls} /></div>
          <div className="md:col-span-2"><label htmlFor="mtgTopic" className={labelCls}>What the page is about <span>(optional when a URL is set)</span></label><input id="mtgTopic" type="text" placeholder="Pricing page for a project management app" value={form.topic} onChange={set("topic")} className={inputCls} /></div>
          <div><label htmlFor="mtgKeyword" className={labelCls}>Main keyword <span>(optional)</span></label><input id="mtgKeyword" type="text" placeholder="project management pricing" value={form.keyword} onChange={set("keyword")} className={inputCls} /></div>
          <div><label htmlFor="mtgBrand" className={labelCls}>Brand <span>(optional)</span></label><input id="mtgBrand" type="text" placeholder="Acme" value={form.brand} onChange={set("brand")} className={inputCls} /></div>
        </div>
        <button type="submit" className="btn btn--dark mt-5" disabled={busy}>{busy ? "Writing…" : "Generate tags"}</button>
        {error && <p role="alert" className="mt-3 text-(length:--text-sm) text-(--color-ink)">{error}</p>}
      </form>

      {data && (
        <div className="mt-6 space-y-6">
          <div className={cardCls} aria-label="Google result preview">
            <p className="text-(length:--text-xs) text-(--color-ink-3) mb-3">Result preview: click any option below to load it</p>
            <p className="text-(length:--text-xs) text-(--color-ink-3)">{host}</p>
            <p className="text-(length:--text-lead) text-(--color-ink) mt-1 truncate">{sel.title || "Pick a title below"}</p>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] mt-1 line-clamp-2">{sel.description || "Pick a description below."}</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className={cardCls}><h2 className="mb-4">Titles</h2><Options kind="title" items={data.titles} /></section>
            <section className={cardCls}><h2 className="mb-4">Descriptions</h2><Options kind="description" items={data.descriptions} /></section>
          </div>
          <section className={cardCls}>
            <div className="flex items-center justify-between gap-4 mb-3"><h2>HTML</h2><CopyButton text={html} label="Copy HTML" /></div>
            <pre className="bg-(--color-fill) rounded-(--radius-md) p-4 text-(length:--text-xs) text-(--color-ink) whitespace-pre-wrap break-words leading-[1.6]">{html}</pre>
            <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.55] mt-4">Written by {data.model} from {data.current ? "the live page content" : "your description"}. Read every option before you ship one — you know the page, the model only read it.</p>
          </section>
        </div>
      )}
      {dialog}
    </div>
  );
}
