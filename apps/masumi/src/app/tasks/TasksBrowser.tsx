"use client";
// Category chips + search over server-rendered task cards. Filtering is
// client-side only: ?category= and ?q= mirror the state but the canonical
// stays /tasks.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FadeIn } from "@summation/shared";

export type TaskHit = { href: string; title: string; description: string; category: string; categoryLabel: string; output: string; coworker: string; role: string; image: string | null; kind: string };
export type BrowserStrings = { all: string; search: string; noMatch: string; clear: string; one: string; many: string; inCat: string; forQ: string; total: string; task: string };

export function TasksBrowser({ hits, cats, s }: { hits: TaskHit[]; cats: { name: string; label: string; n: number }[]; s: BrowserStrings }) {
  const sp = useSearchParams();
  const [cat, setCat] = useState(sp.get("category") ?? "");
  const [q, setQ] = useState(sp.get("q") ?? "");

  const update = (nextCat: string, nextQ: string) => {
    setCat(nextCat);
    setQ(nextQ);
    const u = new URL(location.href);
    if (nextCat) u.searchParams.set("category", nextCat); else u.searchParams.delete("category");
    if (nextQ.trim()) u.searchParams.set("q", nextQ.trim()); else u.searchParams.delete("q");
    history.replaceState(null, "", u.pathname + u.search);
  };

  const needle = q.trim().toLowerCase();
  const shown = hits.filter((h) => (!cat || h.category === cat) && (!needle || `${h.title} ${h.description} ${h.category} ${h.categoryLabel} ${h.coworker} ${h.role}`.toLowerCase().includes(needle)));
  const catLabel = cats.find((c) => c.name === cat)?.label ?? cat;
  const count = cat || needle
    ? (shown.length === 1 ? s.one : s.many).replace("{n}", String(shown.length)) + (cat ? s.inCat.replace("{cat}", catLabel) : "") + (needle ? s.forQ.replace("{q}", q.trim()) : "")
    : s.total;

  return (
    <>
      <p className="text-(length:--text-sm) text-(--color-ink-3) text-center mb-6">{count}</p>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-[520px] mx-auto mb-8">
        <input type="search" value={q} onChange={(e) => update(cat, e.target.value)} placeholder={s.search} aria-label={s.search} autoComplete="off"
          className="w-full rounded-(--radius-md) border border-(--color-rule) bg-white px-4 py-3 text-(length:--text-sm) focus:outline-none focus:border-(--color-ink)" />
      </form>
      <div className="flex flex-wrap gap-2 mb-8">
        {[{ name: "", label: s.all, n: hits.length }, ...cats].map((c) => (
          <button key={c.name} type="button" onClick={() => update(c.name, q)} aria-pressed={cat === c.name} className={`btn btn--sm ${cat === c.name ? "btn--dark" : "btn--quiet"}`}>
            {c.label} <span className="opacity-60">{c.n}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hits.map((h, i) => (
          <FadeIn key={h.href} delay={(i % 6) * 40} className={shown.includes(h) ? "" : "hidden"}>
            <Link href={h.href} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
              <p className="text-(length:--text-xs) text-(--color-ink-3) flex justify-between gap-2"><span>{h.categoryLabel || s.task}</span><span>{h.output}</span></p>
              <h3 className="mt-3 group-hover:opacity-70">{h.title}</h3>
              {h.description && <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1 line-clamp-3">{h.description}</p>}
              <p className="flex items-center gap-2 mt-4 text-(length:--text-xs) text-(--color-ink)">
                {h.image && <img src={h.image} alt="" className={`w-6 h-6 rounded-full bg-(--color-fill) ${h.kind === "agent" ? "object-contain p-0.5" : "object-cover"}`} loading="lazy" />}
                <span className="flex-1 truncate">{h.coworker}</span>
                <span aria-hidden>→</span>
              </p>
            </Link>
          </FadeIn>
        ))}
      </div>
      {shown.length === 0 && (
        <div className="text-center py-12">
          <p className="text-(length:--text-sm) text-(--color-ink-3) mb-4">{s.noMatch}</p>
          <button type="button" onClick={() => update("", "")} className="btn btn--quiet btn--sm">{s.clear}</button>
        </div>
      )}
    </>
  );
}
