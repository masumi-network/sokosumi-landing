"use client";
import { type Locale } from "@/lib/i18n";
import { st as siteCopy } from "@/lib/site-copy";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";

interface Stats {
  totalTransactions: number;
  registeredAgents: number;
  lastTransactionTime: string | null;
  volumeUsdm: number | null;
}

interface Transaction {
  tx_hash: string;
  block_height: number;
  block_time: number;
}

interface Agent {
  asset: string;
  name: string;
  description: string | null;
  author: string | null;
  organization: string | null;
  capability: string | null;
  version: string | null;
  pricingType: string | null;
  image: string | null;
  fingerprint: string | null;
  mintedAt: number | null;
}

type PanelType = "transactions" | "agents" | null;

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function timeAgoFromUnix(ts: number): string {
  const seconds = Math.floor((Date.now() - ts * 1000) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function AnimatedNumber({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  const animate = useCallback(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration]);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) animate(); },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <span ref={ref} className="relative inline-grid tabular-nums" style={{ fontVariantNumeric: "tabular-nums" }}>
      <span className="invisible col-start-1 row-start-1">{value.toLocaleString()}</span>
      <span className="col-start-1 row-start-1 text-right">{display.toLocaleString()}</span>
    </span>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path d="M2.5 3.75L5 6.25L7.5 3.75" />
    </svg>
  );
}

function truncateHash(hash: string): string {
  return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
}

// --- Transactions Panel ---

function TransactionsPanel({ open, locale }: { open: boolean; locale: Locale }) {
  const st = siteCopy(locale);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [txs, setTxs] = useState<Transaction[]>([]);
  const cache = useRef<Map<number, Transaction[]>>(new Map());

  const fetchPage = useCallback(async (p: number) => {
    if (cache.current.has(p)) {
      setTxs(cache.current.get(p)!);
      setPage(p);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/masumi-transactions?page=${p}`);
      const data = await res.json();
      cache.current.set(p, data.transactions);
      setTxs(data.transactions);
      setPage(p);
    } catch {
      // keep current state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && txs.length === 0) fetchPage(1);
  }, [open, txs.length, fetchPage]);

  return (
    <div
      className="grid transition-[grid-template-rows] duration-300 ease-in-out"
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden">
        <div className="mt-6 max-w-2xl mx-auto w-full">
          {loading && txs.length === 0 ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-black/[0.02] rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                {txs.map((tx) => (
                  <div
                    key={tx.tx_hash}
                    className="flex items-center justify-between py-2.5 px-3 border border-transparent transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-(length:--text-xs) md:text-(length:--text-sm) text-(--color-ink) truncate">
                        {truncateHash(tx.tx_hash)}
                      </span>
                      <span className="hidden md:inline text-(length:--text-xs) text-(--color-ink-3) shrink-0">
                        Block {tx.block_height.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-(length:--text-xs) text-(--color-ink-3)">
                        {timeAgoFromUnix(tx.block_time)}
                      </span>
                      <a
                        href={`https://cardanoscan.io/transaction/${tx.tx_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-(--color-ink-3) hover:opacity-70 transition-colors"
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 6.75v2.75a.5.5 0 01-.5.5h-6a.5.5 0 01-.5-.5v-6a.5.5 0 01.5-.5H5.25" />
                          <path d="M7.5 2h2.5v2.5" />
                          <path d="M5.5 6.5L10 2" />
                        </svg>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={() => fetchPage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) disabled:opacity-30 disabled:cursor-default px-3 py-1 rounded-full shadow-(--shadow-panel) hover:border-black/[0.12] transition-colors"
                >
                  {st("STATS1")}
                </button>
                <span className="text-(length:--text-xs) text-(--color-ink-3)">Page {page}</span>
                <button
                  onClick={() => fetchPage(page + 1)}
                  disabled={txs.length < 10 || loading}
                  className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) disabled:opacity-30 disabled:cursor-default px-3 py-1 rounded-full shadow-(--shadow-panel) hover:border-black/[0.12] transition-colors"
                >
                  {st("STATS2")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Agents Panel ---

function formatDate(ts: number): string {
  const d = new Date(ts * 1000);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function AgentCard({ agent }: { agent: Agent }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="shadow-(--shadow-panel) p-4 cursor-pointer transition-colors rounded-(--radius-xl)"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-(length:--text-sm) font-medium text-(--color-ink) leading-tight truncate">
          {agent.name}
        </span>
        {agent.capability && (
          <span className="btn btn--dark shrink-0">
            {agent.capability}
          </span>
        )}
      </div>
      {agent.description && (
        <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.4] mt-1 line-clamp-2">
          {agent.description}
        </p>
      )}
      <div className="flex items-center gap-2 mt-1.5">
        {(agent.author || agent.organization) && (
          <span className="text-(length:--text-xs) text-(--color-ink-3)">
            {[agent.author, agent.organization].filter(Boolean).join(" · ")}
          </span>
        )}
        {(agent.author || agent.organization) && agent.mintedAt && (
          <span className="text-(length:--text-xs) text-(--color-ink-3)">·</span>
        )}
        {agent.mintedAt && (
          <span className="text-(length:--text-xs) text-(--color-ink-3)">
            {formatDate(agent.mintedAt)}
          </span>
        )}
      </div>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="mt-3 pt-3 border-t border-(--color-rule) flex flex-col gap-1.5 text-(length:--text-xs) text-(--color-ink-3)">
            {agent.version && <div>Version: {agent.version}</div>}
            {agent.pricingType && <div>Pricing: {agent.pricingType}</div>}
            {agent.fingerprint && (
              <div className="font-mono text-(length:--text-xs) text-(--color-ink-3)">
                {agent.fingerprint}
              </div>
            )}
            <div className="font-mono text-(length:--text-xs) text-(--color-ink-3) break-all">
              {agent.asset}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentsPanel({ open, locale }: { open: boolean; locale: Locale }) {
  const st = siteCopy(locale);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const cache = useRef<Map<number, Agent[]>>(new Map());

  const fetchPage = useCallback(async (p: number) => {
    if (cache.current.has(p)) {
      setAgents(cache.current.get(p)!);
      setPage(p);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/masumi-agents?page=${p}`);
      const data = await res.json();
      cache.current.set(p, data.agents);
      setAgents(data.agents);
      setPage(p);
    } catch {
      // keep current state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && agents.length === 0) fetchPage(1);
  }, [open, agents.length, fetchPage]);

  return (
    <div
      className="grid transition-[grid-template-rows] duration-300 ease-in-out"
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden">
        <div className="mt-6 max-w-3xl mx-auto w-full">
          {loading && agents.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-black/[0.02] animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {agents.map((agent) => (
                  <AgentCard key={agent.asset} agent={agent} />
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={() => fetchPage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) disabled:opacity-30 disabled:cursor-default px-3 py-1 rounded-full shadow-(--shadow-panel) hover:border-black/[0.12] transition-colors"
                >
                  {st("STATS1")}
                </button>
                <span className="text-(length:--text-xs) text-(--color-ink-3)">Page {page}</span>
                <button
                  onClick={() => fetchPage(page + 1)}
                  disabled={agents.length < 10 || loading}
                  className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) disabled:opacity-30 disabled:cursor-default px-3 py-1 rounded-full shadow-(--shadow-panel) hover:border-black/[0.12] transition-colors"
                >
                  {st("STATS2")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Main Component ---

function ClickableStat({
  value,
  label,
  active,
  onClick,
}: {
  value: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 group cursor-pointer bg-transparent border-0 p-0"
    >
      <span className="text-(length:--text-lead) md:text-(length:--text-heading) font-normal tracking-[-0.5px] text-(--color-ink) leading-none">
        {value}
      </span>
      <span className="text-(length:--text-xs) text-(--color-ink-3) flex items-center gap-1">
        {label}
        <Chevron open={active} />
      </span>
    </button>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <span className="text-(length:--text-lead) md:text-(length:--text-heading) font-normal tracking-[-0.5px] text-(--color-ink) leading-none whitespace-nowrap">
        {value}
      </span>
      <span className="text-(length:--text-xs) text-(--color-ink-3) whitespace-nowrap">{label}</span>
    </div>
  );
}

function SkeletonStat() {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="h-[32px] w-16 bg-black/[0.03] rounded animate-pulse" />
      <div className="h-[12px] w-14 bg-black/[0.03] rounded animate-pulse mt-0.5" />
    </div>
  );
}

export default function MasumiStats({ locale = "en" }: { locale?: Locale }) {
  const st = siteCopy(locale);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelType>(null);

  useEffect(() => {
    fetch("/api/masumi-stats")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setStats)
      .catch(() => setError(true));
  }, []);

  if (error) return null;

  const toggle = (panel: PanelType) =>
    setActivePanel((prev) => (prev === panel ? null : panel));

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 md:flex md:items-center md:gap-10 w-full max-w-2xl">
        {stats ? (
          <>
            <ClickableStat
              value={<AnimatedNumber value={stats.totalTransactions} duration={2200} />}
              label={st("STATS4")}
              active={activePanel === "transactions"}
              onClick={() => toggle("transactions")}
            />
            <div className="hidden md:block w-px h-10 bg-black/[0.06]" />
            <ClickableStat
              value={<AnimatedNumber value={stats.registeredAgents} duration={1800} />}
              label={st("STATS5")}
              active={activePanel === "agents"}
              onClick={() => toggle("agents")}
            />
            <div className="hidden md:block w-px h-10 bg-black/[0.06]" />
            <Stat
              value={
                stats.volumeUsdm != null ? (
                  <span className="flex items-baseline gap-1">
                    <AnimatedNumber value={Math.round(stats.volumeUsdm)} duration={2000} />
                    <span className="text-(length:--text-sm) text-(--color-ink-3) font-normal">USD</span>
                  </span>
                ) : (
                  "\u2014"
                )
              }
              label={st("STATS6")}
            />
            <div className="hidden md:block w-px h-10 bg-black/[0.06]" />
            <Stat
              value={
                stats.lastTransactionTime
                  ? timeAgo(stats.lastTransactionTime)
                  : "\u2014"
              }
              label={st("STATS7")}
            />
          </>
        ) : (
          <>
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
          </>
        )}
      </div>

      <Link
        href="/explorer"
        className="text-(length:--text-sm) text-(--color-ink-3) hover:opacity-70 transition-colors flex items-center gap-1"
      >
        {st("STATS3")}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 3l3 3-3 3" />
        </svg>
      </Link>

      {/* Expand panels */}
      <div className="w-full px-4">
        <TransactionsPanel open={activePanel === "transactions"} locale={locale} />
        <AgentsPanel open={activePanel === "agents"} locale={locale} />
      </div>
    </div>
  );
}
