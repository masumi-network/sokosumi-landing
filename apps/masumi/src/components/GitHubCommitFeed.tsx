"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Repo = {
  name: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
};

type Commit = {
  sha: string;
  shortSha: string;
  message: string;
  url: string;
  date: string;
  author: {
    name: string;
    login: string | null;
    avatarUrl: string | null;
  };
  repo: Repo;
};

type RepoListing = Repo & {
  commits28d: number;
};

type FeedStats = {
  totalCommits: number;
  avgPerDay: number;
  headlineDays: number;
  sparklineWeeks: number;
  topRepos: RepoListing[];
  weeklyTotals: number[];
};

type FeedResponse = {
  commits: Commit[];
  repos: Repo[];
  allRepos: RepoListing[];
  stats: FeedStats;
  updatedAt: string;
};

const COLLAPSED_COMMITS = 8;
const COLLAPSED_REPOS = 6;

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Sparkline({
  data,
  width = 100,
  height = 24,
  color = "#000",
}: {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  if (data.length === 0) return null;
  const max = Math.max(1, ...data);
  const barWidth = width / data.length;
  return (
    <svg width={width} height={height} className="block shrink-0">
      {data.map((value, i) => {
        const h = Math.max(1, (value / max) * height);
        return (
          <rect
            key={i}
            x={i * barWidth + 0.5}
            y={height - h}
            width={Math.max(1, barWidth - 1)}
            height={h}
            fill={color}
            opacity={value === 0 ? 0.08 : 0.65}
          />
        );
      })}
    </svg>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-(length:--text-lead) md:text-(length:--text-heading) font-normal tracking-[-0.4px] text-(--color-ink) leading-none tabular-nums">
        {value}
      </span>
      <span className="text-(length:--text-sm) text-(--color-ink-3)">
        {label}
      </span>
    </div>
  );
}

function CommitRow({ commit }: { commit: Commit }) {
  return (
    <a
      href={commit.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-start gap-3 py-2.5 px-3 border border-transparent hover:bg-black/[0.01] transition-colors group"
    >
      {commit.author.avatarUrl ? (
        <Image
          src={commit.author.avatarUrl}
          alt={commit.author.login ?? commit.author.name}
          width={20}
          height={20}
          className="rounded-full shrink-0 mt-0.5"
          unoptimized
        />
      ) : (
        <div className="btn btn--dark w-5 h-5 shrink-0 mt-0.5 flex items-center justify-center">
          {commit.author.name.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-(length:--text-xs) text-(--color-ink-3) shrink-0">
            {commit.repo.name}
          </span>
          <span className="font-mono text-(length:--text-xs) text-(--color-ink-3) shrink-0">
            {commit.shortSha}
          </span>
        </div>
        <div className="text-(length:--text-sm) text-(--color-ink) leading-snug mt-0.5 line-clamp-2">
          {commit.message}
        </div>
        <div className="text-(length:--text-xs) text-(--color-ink-3) mt-0.5">
          {commit.author.login ?? commit.author.name} · {timeAgo(commit.date)}
        </div>
      </div>
    </a>
  );
}

function RepoActivityRow({ repo, max }: { repo: RepoListing; max: number }) {
  const widthPct = max > 0 ? Math.max(2, (repo.commits28d / max) * 100) : 0;
  return (
    <a
      href={repo.htmlUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-4 py-2 px-3 border border-transparent hover:bg-black/[0.01] transition-colors group"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-(length:--text-sm) text-(--color-ink) truncate">{repo.name}</span>
          {repo.language && (
            <span className="text-(length:--text-xs) text-(--color-ink-3) shrink-0">{repo.language}</span>
          )}
        </div>
        <div className="btn btn--dark mt-1 h-1">
          <div
            className="h-full bg-black/60 group-hover:bg-black transition-colors"
            style={{ width: `${widthPct}%` }}
          />
        </div>
      </div>
      <span className="text-(length:--text-sm) text-(--color-ink) tabular-nums w-12 text-right shrink-0">
        {repo.commits28d}
      </span>
    </a>
  );
}

function RepoCard({ repo }: { repo: RepoListing }) {
  return (
    <a
      href={repo.htmlUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col gap-1.5 p-3 shadow-(--shadow-panel) hover:bg-black/[0.01] transition-colors group rounded-(--radius-xl)"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-(length:--text-sm) font-medium text-(--color-ink) leading-tight break-all">
          {repo.name}
        </span>
        {repo.commits28d > 0 && (
          <span className="text-(length:--text-xs) text-(--color-ink-3) tabular-nums shrink-0 mt-0.5">
            {repo.commits28d} · 28d
          </span>
        )}
      </div>
      {repo.description && (
        <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.4] line-clamp-2">
          {repo.description}
        </p>
      )}
      <div className="flex items-center gap-2 mt-auto pt-1 text-(length:--text-xs) text-(--color-ink-3)">
        {repo.language && <span>{repo.language}</span>}
        {repo.language && repo.stars > 0 && <span>·</span>}
        {repo.stars > 0 && (
          <span className="flex items-center gap-0.5">
            <svg width="9" height="9" viewBox="0 0 9 9" fill="currentColor" aria-hidden>
              <path d="M4.5.5l1.18 2.39 2.64.38-1.91 1.86.45 2.62L4.5 6.51 2.14 7.75l.45-2.62L.68 3.27l2.64-.38z" />
            </svg>
            {repo.stars}
          </span>
        )}
        <span className="ml-auto">{timeAgo(repo.pushedAt)}</span>
      </div>
    </a>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-start gap-3 py-2.5 px-3">
      <div className="btn btn--dark w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-32 bg-black/[0.04] rounded animate-pulse" />
        <div className="h-3 w-3/4 bg-black/[0.03] rounded animate-pulse" />
        <div className="h-3 w-20 bg-black/[0.03] rounded animate-pulse" />
      </div>
    </div>
  );
}

type RepoSort = "activity" | "pushed" | "name" | "stars";

export default function GitHubCommitFeed() {
  const [data, setData] = useState<FeedResponse | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reposExpanded, setReposExpanded] = useState(false);
  const [repoSort, setRepoSort] = useState<RepoSort>("activity");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/github-feed")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return null;

  const visibleCommits = data
    ? expanded
      ? data.commits
      : data.commits.slice(0, COLLAPSED_COMMITS)
    : [];
  const hiddenCount = data ? data.commits.length - COLLAPSED_COMMITS : 0;
  const topRepoMax = data?.stats.topRepos[0]?.commits28d ?? 0;

  const sortedRepos = data
    ? [...data.allRepos].sort((a, b) => {
        switch (repoSort) {
          case "activity":
            return b.commits28d - a.commits28d || a.name.localeCompare(b.name);
          case "pushed":
            return a.pushedAt < b.pushedAt ? 1 : -1;
          case "stars":
            return b.stars - a.stars || a.name.localeCompare(b.name);
          case "name":
            return a.name.localeCompare(b.name);
        }
      })
    : [];

  return (
    <section className="w-full">
      <div className="flex items-baseline justify-between flex-wrap gap-2 mb-6">
        <div>
          <h2 className="">
            GitHub Activity
          </h2>
          <p className="text-(length:--text-sm) text-(--color-ink-3) mt-1">
            Latest commits across the{" "}
            <a
              href="https://github.com/orgs/masumi-network/repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#ddd] hover:decoration-black"
            >
              masumi-network
            </a>{" "}
            organisation.
          </p>
        </div>
        {data && (
          <span className="text-(length:--text-xs) text-(--color-ink-3)">
            Updated {timeAgo(data.updatedAt)}
          </span>
        )}
      </div>

      {/* Stats panel */}
      {data && (
        <div className="shadow-(--shadow-panel) p-5 mb-6 rounded-(--radius-xl)">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <Stat
              value={data.stats.totalCommits.toLocaleString()}
              label={`Commits · last ${data.stats.headlineDays}d`}
            />
            <Stat
              value={data.stats.avgPerDay.toLocaleString()}
              label="Avg per day"
            />
            <Stat
              value={data.allRepos
                .filter((r) => r.commits28d > 0)
                .length.toLocaleString()}
              label={`Active repos · last ${data.stats.headlineDays}d`}
            />
            <div className="flex flex-col gap-1">
              <Sparkline data={data.stats.weeklyTotals} width={140} height={32} />
              <span className="text-(length:--text-sm) text-(--color-ink-3)">
                Last {data.stats.sparklineWeeks} weeks
              </span>
            </div>
          </div>

          {/* Most active repos */}
          {data.stats.topRepos.length > 0 && (
            <div className="mt-6 pt-5 border-t border-(--color-rule)">
              <h3 className="text-(length:--text-sm) text-(--color-ink-3) mb-2">
                Most active repos · last {data.stats.headlineDays} days
              </h3>
              <div className="flex flex-col">
                {data.stats.topRepos.map((repo) => (
                  <RepoActivityRow key={repo.name} repo={repo} max={topRepoMax} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* All repos */}
      {data && data.allRepos.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h3 className="text-(--color-ink-3)">
              All repos · {data.allRepos.length}
            </h3>
            <div className="flex gap-1">
              {(
                [
                  ["activity", "Activity"],
                  ["pushed", "Pushed"],
                  ["stars", "Stars"],
                  ["name", "Name"],
                ] as Array<[RepoSort, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setRepoSort(key)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                    repoSort === key
                      ? "border-black/[0.12] text-(--color-ink) bg-black/[0.03]"
                      : "border-transparent text-(--color-ink-3) hover:text-(--color-ink)"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(reposExpanded ? sortedRepos : sortedRepos.slice(0, COLLAPSED_REPOS)).map(
              (repo) => (
                <RepoCard key={repo.name} repo={repo} />
              ),
            )}
          </div>
          {sortedRepos.length > COLLAPSED_REPOS && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={() => setReposExpanded((v) => !v)}
                className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) transition-colors px-4 py-2 rounded-full shadow-(--shadow-panel) hover:border-black/[0.16]"
              >
                {reposExpanded
                  ? "Show less"
                  : `Show ${sortedRepos.length - COLLAPSED_REPOS} more repos`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Commit list */}
      <div className="flex flex-col gap-1">
        {data ? (
          data.commits.length === 0 ? (
            <div className="py-8 text-center text-(length:--text-sm) text-(--color-ink-3)">
              No commits found
            </div>
          ) : (
            visibleCommits.map((c) => (
              <CommitRow key={`${c.repo.name}-${c.sha}`} commit={c} />
            ))
          )
        ) : (
          Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
        )}
      </div>

      {/* Expand/collapse */}
      {data && hiddenCount > 0 && (
        <div className="mt-3 flex justify-center">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[12px] text-(--color-ink-3) hover:text-(--color-ink) transition-colors px-4 py-2 rounded-full shadow-(--shadow-panel) hover:border-black/[0.16]"
          >
            {expanded
              ? "Show less"
              : `Show ${hiddenCount} more commit${hiddenCount === 1 ? "" : "s"}`}
          </button>
        </div>
      )}
    </section>
  );
}
