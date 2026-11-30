"use client";
// The plan cards with the team-size slider. seats × price and seats × credits
// per plan; nothing else, because the product publishes nothing else per tier.
import { useState } from "react";
import { FadeIn } from "@summation/shared";
import type { Locale } from "@/lib/i18n";

export type Plan = { name: string; price: string; per: string | null; credits: string; featured: boolean; tagline: string };
type Labels = Record<"teamSize" | "seat" | "seats" | "forOne" | "forMany" | "free" | "perMonth" | "noCard" | "credits" | "creditsPerSeat" | "getStarted", string>;

const amount = (p: Plan) => (p.price === "Free" ? 0 : Number((p.price.match(/[\d.,]+/) || ["0"])[0].replace(/,/g, "")));
const creditsOf = (p: Plan) => Number((p.credits.match(/^([\d,]+)/) || ["0"])[0].replace(/,/g, ""));
const SEAT_MAX = 50;

export function PlanBoard({ plans, locale, labels: L, signup, initialSeats }: { plans: Plan[]; locale: Locale; labels: Labels; signup: string; initialSeats: number }) {
  const [seats, setSeats] = useState(initialSeats);
  const intl = locale === "de" ? "de-DE" : "en-US";
  const num = (n: number) => n.toLocaleString(intl);
  const eur = (n: number) => n.toLocaleString(intl, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const max = Math.max(SEAT_MAX, seats);

  return (
    <div className="bg-(--color-fill) rounded-(--radius-xl) p-4 md:p-6">
      <form method="get" className="flex flex-wrap items-center gap-4 mb-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="seats" className="text-(length:--text-sm) text-(--color-ink-3)">{L.teamSize}</label>
        <input id="seats" name="seats" type="range" min={1} max={max} step={1} value={seats} onChange={(e) => setSeats(Number(e.target.value))} className="flex-1 min-w-[160px] accent-black" />
        <output htmlFor="seats" className="text-(length:--text-sm) text-(--color-ink) min-w-[80px]">
          {num(seats)} {seats === 1 ? L.seat : L.seats}
        </output>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((p, i) => {
          const price = amount(p);
          const credits = creditsOf(p);
          const m = p.credits.match(/^([\d,]+)\s+(.+)$/);
          return (
            <FadeIn key={p.name} delay={i * 40}>
              <article className={`bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full ${p.featured ? "border border-(--color-ink)" : ""}`}>
                <h2>{p.name}</h2>
                <p className="mt-3">
                  <span className="text-(length:--text-heading) text-(--color-ink)">{price ? eur(price) : L.free}</span>
                  <span className="block text-(length:--text-sm) text-(--color-ink-3) mt-1">{p.per ? L.perMonth : L.noCard}</span>
                </p>
                <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-3">{p.tagline}</p>
                {m && (
                  <p className="text-(length:--text-sm) text-(--color-ink) mt-4">
                    <span>{locale === "de" ? m[1].replace(/,/g, ".") : m[1]}</span> {L.creditsPerSeat}
                  </p>
                )}
                <div className="border-t border-(--color-rule) mt-5 pt-4 flex-1">
                  <p className="text-(length:--text-xs) text-(--color-ink-3)">{(seats === 1 ? L.forOne : L.forMany).replace("{n}", num(seats))}</p>
                  <p className="text-(length:--text-sm) text-(--color-ink) mt-1">
                    {price ? eur(price * seats) : L.free}
                    {price ? <span className="text-(--color-ink-3)"> {L.perMonth}</span> : null}
                  </p>
                  <p className="text-(length:--text-sm) text-(--color-ink) mt-1">
                    {num(credits * seats)} <span className="text-(--color-ink-3)">{L.credits}</span>
                  </p>
                </div>
                <a href={signup} className={`btn mt-6 ${p.featured ? "btn--dark" : "btn--quiet"}`}>{L.getStarted}</a>
              </article>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
