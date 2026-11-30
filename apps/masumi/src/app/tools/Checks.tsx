"use client";
// Pieces shared by the OG and llms.txt checkers: the URL bar with try chips,
// the pass/warn/error filter, the check list, tabs and a copy button.
import { useState, type FormEvent, type ReactNode } from "react";
import { inputCls } from "./ui";

export type Check = { level: "error" | "warn" | "pass"; title: string; tag: string; detail: string };

export function UrlBar({ value, onChange, onSubmit, busy, placeholder, tries, error, label }: {
  value: string; onChange: (v: string) => void; onSubmit: (url: string) => void; busy: boolean; placeholder: string;
  tries: [string, string][]; error: string; label: string;
}) {
  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit(value);
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="flex flex-col sm:flex-row gap-2">
        <label className="sr-only" htmlFor="toolUrl">{label}</label>
        <input id="toolUrl" name="url" type="text" inputMode="url" autoComplete="url" spellCheck={false} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} required />
        <button type="submit" className="btn btn--dark" disabled={busy}>{busy ? "Checking…" : "Check"}</button>
      </div>
      <p className="flex flex-wrap items-center gap-2 mt-3 text-(length:--text-xs) text-(--color-ink-3)">
        <span>Try</span>
        {tries.map(([url, name]) => <button key={url} type="button" onClick={() => onSubmit(url)} className="underline underline-offset-2 hover:opacity-70">{name}</button>)}
      </p>
      {error && <p role="alert" className="mt-3 text-(length:--text-sm) text-(--color-ink)">{error}</p>}
    </form>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: [string, string][]; active: string; onChange: (k: string) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2 mb-4">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={key === active} onClick={() => onChange(key)} className={`btn btn--sm ${key === active ? "btn--dark" : "btn--quiet"}`}>{label}</button>
      ))}
    </div>
  );
}

export function CheckReport({ checks, heading }: { checks: Check[]; heading: string }) {
  const [filter, setFilter] = useState("");
  const counts = { error: 0, warn: 0, pass: 0 };
  checks.forEach((c) => { counts[c.level] += 1; });
  const rows: [keyof typeof counts, string][] = [
    ["error", counts.error === 1 ? "problem" : "problems"],
    ["warn", counts.warn === 1 ? "warning" : "warnings"],
    ["pass", "passing"],
  ];
  const shown = filter ? checks.filter((c) => c.level === filter) : checks;
  const mark = { error: "!", warn: "!", pass: "✓" };
  return (
    <div>
      <div role="group" aria-label="Filter checks" className="flex flex-wrap gap-2 mb-4">
        {rows.map(([level, word]) => (
          <button key={level} type="button" aria-pressed={filter === level} onClick={() => setFilter(filter === level ? "" : level)} className={`btn btn--sm ${filter === level ? "btn--dark" : "btn--quiet"} ${counts[level] === 0 ? "opacity-50" : ""}`}>
            {counts[level]} {word}
          </button>
        ))}
      </div>
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <h2>{heading}</h2>
        <span className="text-(length:--text-xs) text-(--color-ink-3)">{checks.length} checks{filter ? ", filtered" : ""}</span>
      </div>
      <div className="border-t border-(--color-rule)">
        {shown.map((c, i) => (
          <div key={i} className="flex gap-3 py-4 border-b border-(--color-rule)">
            <span aria-hidden="true" className={`shrink-0 w-6 h-6 rounded-full inline-flex items-center justify-center text-(length:--text-xs) ${c.level === "pass" ? "bg-(--color-fill) text-(--color-ink-3)" : "bg-black text-white"}`}>{mark[c.level]}</span>
            <div className="min-w-0">
              <p className="text-(length:--text-sm) text-(--color-ink)">{c.title} <code className="text-(length:--text-xs) text-(--color-ink-3) ml-1">{c.tag}</code></p>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-1">{c.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState(label);
  return (
    <button type="button" className="btn btn--quiet btn--sm" onClick={() => navigator.clipboard.writeText(text).then(() => { setState("Copied"); setTimeout(() => setState(label), 1600); }, () => setState("Press ⌘C"))}>
      {state}
    </button>
  );
}

export function Source({ children, text }: { children: ReactNode; text: string }) {
  return (
    <div className="relative bg-(--color-fill) rounded-(--radius-md) p-4 overflow-x-auto">
      <div className="absolute right-3 top-3"><CopyButton text={text} /></div>
      <pre className="text-(length:--text-xs) text-(--color-ink) whitespace-pre-wrap break-words leading-[1.6] pr-20">{children}</pre>
    </div>
  );
}

// People type a bare domain. That is the common case, not the exception.
export function normalise(value: string) {
  const text = String(value || "").trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : "https://" + text.replace(/^\/+/, "");
}

// GET a tool API; throws the server's error message.
export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.error) throw new Error(body.error || "That check did not work. Try again.");
  return body as T;
}
