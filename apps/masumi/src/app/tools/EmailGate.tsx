"use client";
// Email gate for the free tools, ported from assets/email-gate.js. The first
// run of a tool asks for an email once (remembered in localStorage), posts it
// to /api/tool-email, then replays the action. Doubles as a spam brake.
import { useCallback, useRef, useState, type FormEvent } from "react";
import { inputCls } from "./ui";

const DONE_KEY = "soko-tool-email";
// Keep identical to CONSENT in lib/marketing.js: it is stored with every row.
const CONSENT = "By submitting, you agree to receive marketing emails from Sokosumi. Unsubscribe anytime.";

function subscribed() {
  try {
    return localStorage.getItem(DONE_KEY) === "done";
  } catch {
    return false;
  }
}

export function useEmailGate(tool: string) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  const gate = useCallback((run: () => void) => {
    if (subscribed()) return run();
    pending.current = run;
    setOpen(true);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    if (!email || email.indexOf("@") < 1) return setError("Please add a valid email address.");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/tool-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tool, path: location.pathname, locale: document.documentElement.lang === "de" ? "de" : "en", website: data.get("website") }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "That did not work. Try again.");
      try {
        localStorage.setItem(DONE_KEY, "done");
      } catch {}
      setDone(true);
      setTimeout(() => {
        setOpen(false);
        setDone(false);
        pending.current?.();
        pending.current = null;
      }, 900);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const dialog = open ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="egTitle" className="bg-white rounded-(--radius-xl) shadow-(--shadow-panel) p-6 md:p-8 w-full max-w-[460px]">
        {done ? (
          <h2 id="egTitle">Thanks, you’re in.</h2>
        ) : (
          <>
            <h2 id="egTitle" className="mb-3">Enter your email to use the free tools</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mb-5">You only do this once. We’ll send you new free tools and product updates from Sokosumi.</p>
            <form onSubmit={submit} noValidate>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="sr-only" htmlFor="egEmail">Email address</label>
                <input id="egEmail" name="email" type="email" placeholder="you@company.com" autoComplete="email" required autoFocus className={inputCls} />
                <button type="submit" className="btn btn--dark" disabled={busy}>Continue</button>
              </div>
              {error && <p role="alert" className="text-(length:--text-sm) text-(--color-ink) mt-3">{error}</p>}
              <p className="text-(length:--text-xs) text-(--color-ink-3) mt-4">{CONSENT}</p>
            </form>
          </>
        )}
      </div>
    </div>
  ) : null;

  return { gate, dialog };
}
