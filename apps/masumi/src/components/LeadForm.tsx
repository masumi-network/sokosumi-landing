// Form primitives for the lead pages (sales, support, list your agent).
// Plain HTML forms that POST to an API route and come back with ?sent=1 or
// ?error=, so they work without JavaScript. No client code.
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-(--radius-md) border border-(--color-rule) bg-white px-4 py-3 text-(length:--text-sm) focus:outline-none focus:border-(--color-ink)";

export function Field({ label, hint, children, optional }: { label: ReactNode; hint?: ReactNode; children: ReactNode; optional?: string }) {
  return (
    <label className="block">
      <span className="block text-(length:--text-sm) text-(--color-ink) mb-2">
        {label}
        {optional && <span className="text-(--color-ink-3)"> ({optional})</span>}
      </span>
      {children}
      {hint && <span className="block text-(length:--text-xs) text-(--color-ink-3) mt-2 leading-[1.5]">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-(length:--text-sm) text-(--color-ink) bg-(--color-fill) rounded-(--radius-md) px-4 py-3">
      {message}
    </p>
  );
}

/** Hidden from people, tempting to bots. */
export function Honeypot() {
  return (
    <div className="absolute left-[-9999px] w-px h-px overflow-hidden" aria-hidden>
      <label>
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function Check({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
      <span className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-full bg-black text-white text-(length:--text-xs) shrink-0 mt-0.5" aria-hidden>
        ✓
      </span>
      <span>{children}</span>
    </li>
  );
}

export type Search = Record<string, string | string[] | undefined>;
export const pick = (sp: Search, k: string): string => {
  const v = sp[k];
  return (Array.isArray(v) ? v[0] : v) ?? "";
};
