"use client";
// The maths for /tools/*-calculator, ported from assets/calculators.js.
import { useState, type FormEvent } from "react";
import { useEmailGate } from "../EmailGate";
import { inputCls, labelCls } from "../ui";
import type { Field } from "./data";

const money = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const count = (v: number) => Math.round(v).toLocaleString("en-US");
const pct = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + "%";
const ratio = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + "×";

// "1,250", "$3 000", "2.5%" all read as numbers. Zero is a number too.
function num(raw: string): number | null {
  const cleaned = String(raw || "").replace(/[$€£%,\s]/g, "");
  if (!cleaned) return null;
  const v = Number(cleaned);
  return isFinite(v) && v >= 0 ? v : NaN;
}

type Row = { value: string; label: string; text: string };
type V = Record<string, number>;
type Solve = { keys: string[]; percentToRatio?: string; out: Record<string, (v: V) => Row> };
type Derive = { required: string[]; optional?: string[]; run: (v: Record<string, number | null>, s: Record<string, string>) => { rows?: Row[]; error?: string } };

const SOLVE: Record<string, Solve> = {
  cpm: {
    keys: ["cost", "impressions", "cpm"],
    out: {
      cpm: (v) => ({ value: money((v.cost / v.impressions) * 1000), label: "CPM", text: `You pay ${money((v.cost / v.impressions) * 1000)} for every 1,000 impressions.` }),
      cost: (v) => ({ value: money((v.cpm * v.impressions) / 1000), label: "Ad spend", text: `${count(v.impressions)} impressions at ${money(v.cpm)} CPM cost ${money((v.cpm * v.impressions) / 1000)}.` }),
      impressions: (v) => ({ value: count((v.cost / v.cpm) * 1000), label: "Impressions", text: `${money(v.cost)} at ${money(v.cpm)} CPM buys ${count((v.cost / v.cpm) * 1000)} impressions.` }),
    },
  },
  ctr: {
    keys: ["clicks", "impressions", "ctr"],
    out: {
      ctr: (v) => ({ value: pct((v.clicks / v.impressions) * 100), label: "CTR", text: `${count(v.clicks)} clicks from ${count(v.impressions)} impressions is a ${pct((v.clicks / v.impressions) * 100)} click-through rate.` }),
      clicks: (v) => ({ value: count((v.impressions * v.ctr) / 100), label: "Clicks", text: `A ${pct(v.ctr)} CTR on ${count(v.impressions)} impressions is ${count((v.impressions * v.ctr) / 100)} clicks.` }),
      impressions: (v) => ({ value: count(v.clicks / (v.ctr / 100)), label: "Impressions", text: `You need ${count(v.clicks / (v.ctr / 100))} impressions for ${count(v.clicks)} clicks at ${pct(v.ctr)} CTR.` }),
    },
  },
  cpc: {
    keys: ["cost", "clicks", "cpc"],
    out: {
      cpc: (v) => ({ value: money(v.cost / v.clicks), label: "CPC", text: `Each click cost ${money(v.cost / v.clicks)}.` }),
      cost: (v) => ({ value: money(v.cpc * v.clicks), label: "Ad spend", text: `${count(v.clicks)} clicks at ${money(v.cpc)} each cost ${money(v.cpc * v.clicks)}.` }),
      clicks: (v) => ({ value: count(v.cost / v.cpc), label: "Clicks", text: `${money(v.cost)} buys ${count(v.cost / v.cpc)} clicks at ${money(v.cpc)} CPC.` }),
    },
  },
  cpa: {
    keys: ["cost", "conversions", "cpa"],
    out: {
      cpa: (v) => ({ value: money(v.cost / v.conversions), label: "CPA", text: `Each conversion cost ${money(v.cost / v.conversions)}.` }),
      cost: (v) => ({ value: money(v.cpa * v.conversions), label: "Ad spend", text: `${count(v.conversions)} conversions at ${money(v.cpa)} each cost ${money(v.cpa * v.conversions)}.` }),
      conversions: (v) => ({ value: count(v.cost / v.cpa), label: "Conversions", text: `${money(v.cost)} buys ${count(v.cost / v.cpa)} conversions at ${money(v.cpa)} CPA.` }),
    },
  },
  roas: {
    keys: ["revenue", "spend", "roas"],
    percentToRatio: "roas",
    out: {
      roas: (v) => {
        const r = v.revenue / v.spend;
        return { value: ratio(r), label: "ROAS", text: `Every $1 of ads returned ${money(r)} of revenue (${pct(r * 100)}).` };
      },
      revenue: (v) => ({ value: money(v.roas * v.spend), label: "Revenue", text: `A ${ratio(v.roas)} ROAS on ${money(v.spend)} of spend is ${money(v.roas * v.spend)} in revenue.` }),
      spend: (v) => ({ value: money(v.revenue / v.roas), label: "Ad spend", text: `${money(v.revenue)} of revenue at ${ratio(v.roas)} ROAS means ${money(v.revenue / v.roas)} of spend.` }),
    },
  },
};

const DERIVE: Record<string, Derive> = {
  breakeven: {
    required: ["margin"],
    run: (v) => {
      const margin = v.margin as number;
      if (margin > 100) return { error: "A gross margin above 100% is not a margin." };
      const be = 100 / margin;
      return { rows: [{ value: ratio(be), label: "Break-even ROAS", text: `At a ${pct(margin)} gross margin, a campaign below ${ratio(be)} ROAS loses money.` }] };
    },
  },
  ltv: {
    required: ["aov", "frequency", "years"],
    optional: ["margin"],
    run: (v) => {
      const aov = v.aov as number, frequency = v.frequency as number, years = v.years as number;
      const ltv = aov * frequency * years;
      const rows: Row[] = [{ value: money(ltv), label: "Customer lifetime value", text: `${money(aov)} per order × ${frequency} orders a year × ${years} years.` }];
      if (v.margin !== null) {
        if (v.margin > 100) return { error: "A gross margin above 100% is not a margin." };
        rows.push({ value: money((ltv * v.margin) / 100), label: `Lifetime profit (at ${pct(v.margin)} margin)`, text: "The number to hold your acquisition cost against." });
      }
      return { rows };
    },
  },
  cac: {
    required: ["spend", "customers"],
    optional: ["ltv"],
    run: (v) => {
      const cac = (v.spend as number) / (v.customers as number);
      const rows: Row[] = [{ value: money(cac), label: "CAC", text: `Each new customer cost ${money(cac)} to win.` }];
      if (v.ltv !== null) {
        const r = v.ltv / cac;
        rows.push({ value: ratio(r).replace("×", ":1"), label: "LTV : CAC", text: r >= 3 ? "At or above the common 3:1 benchmark." : "Below the common 3:1 benchmark." });
      }
      return { rows };
    },
  },
  engagement: {
    required: ["engagements", "audience"],
    optional: ["posts"],
    run: (v, s) => {
      const basis = s.basis || "followers";
      // The post average only makes sense against followers: reach and views are already per post.
      const usePosts = basis === "followers" && v.posts !== null;
      const perPost = usePosts ? (v.engagements as number) / (v.posts as number) : (v.engagements as number);
      const er = (perPost / (v.audience as number)) * 100;
      const scope = usePosts ? `average per post across ${count(v.posts as number)} posts` : "";
      return { rows: [{ value: pct(er), label: `Engagement rate (by ${basis})`, text: `${count(perPost)} engagements ÷ ${count(v.audience as number)} ${basis}${scope ? ", " + scope : ""}.` }] };
    },
  },
};

const BAD_NUMBER = "One of the numbers could not be read. Digits only, like 1250 or 4.50.";

function compute(id: string, raws: Record<string, string>, selects: Record<string, string>): { rows?: Row[]; error?: string } {
  const values: Record<string, number | null> = {};
  for (const k of Object.keys(raws)) values[k] = num(raws[k]);
  const solve = SOLVE[id];
  let rows: Row[] | undefined;
  if (solve) {
    // "400%" in the ROAS field means 4×, not 400×.
    const p = solve.percentToRatio;
    if (p && values[p] !== null && !isNaN(values[p]) && raws[p].includes("%")) values[p] = values[p] / 100;
    if (solve.keys.some((k) => values[k] !== null && isNaN(values[k]))) return { error: BAD_NUMBER };
    const empty = solve.keys.filter((k) => values[k] === null);
    if (empty.length === 0) return { error: "All three fields are filled. Clear the one you want calculated." };
    if (empty.length > 1) return { error: "Fill any two fields, and the third is calculated." };
    rows = [solve.out[empty[0]](values as V)];
  } else {
    const derive = DERIVE[id];
    if (derive.required.some((k) => values[k] === null)) return { error: "Fill every required field first." };
    if ([...derive.required, ...(derive.optional || [])].some((k) => values[k] !== null && isNaN(values[k]))) return { error: BAD_NUMBER };
    const out = derive.run(values, selects);
    if (out.error) return out;
    rows = out.rows;
  }
  if (rows!.some((r) => /∞|NaN/.test(r.value))) return { error: "These numbers divide by zero. Check the inputs." };
  return { rows };
}

export default function Calculator({ id, fields, hint, mini }: { id: string; fields: Field[]; hint?: string; mini?: boolean }) {
  const { gate, dialog } = useEmailGate("calculators");
  const [raws, setRaws] = useState<Record<string, string>>(() => Object.fromEntries(fields.filter((f) => !f.select).map((f) => [f.key, ""])));
  const [selects, setSelects] = useState<Record<string, string>>(() => Object.fromEntries(fields.filter((f) => f.select).map((f) => [f.key, f.select![0].value])));
  const [out, setOut] = useState<{ rows?: Row[]; error?: string }>({});

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    gate(() => setOut(compute(id, raws, selects)));
  }
  function clear() {
    setRaws(Object.fromEntries(Object.keys(raws).map((k) => [k, ""])));
    setOut({});
  }

  return (
    <form onSubmit={onSubmit} noValidate className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
      {hint && <p className="text-(length:--text-sm) text-(--color-ink-3) mb-5">{hint}</p>}
      <div className={`grid grid-cols-1 ${mini ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"} gap-4`}>
        {fields.map((f) => {
          const fid = `calc-${id}-${f.key}`;
          return (
            <div key={f.key}>
              <label htmlFor={fid} className={labelCls}>{f.label}</label>
              {f.select ? (
                <select id={fid} value={selects[f.key]} onChange={(e) => setSelects({ ...selects, [f.key]: e.target.value })} className={inputCls}>
                  {f.select.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <div className="relative">
                  {f.unit === "$" && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-(length:--text-sm) text-(--color-ink-3)">$</span>}
                  <input id={fid} inputMode="decimal" autoComplete="off" placeholder={f.placeholder} value={raws[f.key]} onChange={(e) => setRaws({ ...raws, [f.key]: e.target.value })} className={`${inputCls} ${f.unit === "$" ? "pl-8" : ""} ${f.unit && f.unit !== "#" && f.unit !== "$" ? "pr-10" : ""}`} />
                  {f.unit && f.unit !== "#" && f.unit !== "$" && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-(length:--text-sm) text-(--color-ink-3)">{f.unit}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 mt-5">
        <button type="submit" className="btn btn--dark">Calculate</button>
        {!mini && <button type="button" onClick={clear} className="btn btn--quiet">Clear</button>}
      </div>
      {out.error && <p role="alert" className="mt-4 text-(length:--text-sm) text-(--color-ink)">{out.error}</p>}
      {out.rows && (
        <div aria-live="polite" className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {out.rows.map((r) => (
            <div key={r.label} className="bg-(--color-fill) rounded-(--radius-md) p-5">
              <p className="text-(length:--text-sm) text-(--color-ink-3)">{r.label}</p>
              <p className="text-(length:--text-heading) text-(--color-ink) mt-1">{r.value}</p>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2">{r.text}</p>
            </div>
          ))}
        </div>
      )}
      {dialog}
    </form>
  );
}
