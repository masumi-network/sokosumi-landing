// Content reads from the repo instead of Payload. The documents under
// content/cms/ are the export of the old CMS (scripts/export-cms.mjs);
// this module answers the same Payload-style queries the call sites
// already send, so nothing above it had to change.
//
// Both former sites (masumi, sokosumi) are served together: the `site`
// predicate is ignored. Slugs never collided between the two.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

export type Doc = Record<string, unknown> & { id: string; _status?: string };
type Locale = "en" | "de";

const ROOT = path.join(process.cwd(), "content", "cms");
const MEDIA_PREFIX = "/cms-media/";
const cache = new Map<string, Doc[]>();

/** Media objects keep their CMS shape but point at the committed files. */
function localizeMedia(node: unknown): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const n of node) localizeMedia(n);
    return;
  }
  const o = node as Record<string, unknown>;
  if (typeof o.filename === "string" && typeof o.mimeType === "string") {
    o.url = MEDIA_PREFIX + o.filename;
    if (o.sizes && typeof o.sizes === "object") {
      for (const size of Object.values(o.sizes as Record<string, Record<string, unknown>>)) {
        if (size && typeof size === "object") size.url = o.url;
      }
    }
  }
  for (const v of Object.values(o)) localizeMedia(v);
}

function readLocale(collection: string, locale: Locale): Map<string, Doc> {
  const out = new Map<string, Doc>();
  const dir = path.join(ROOT, collection);
  if (!existsSync(dir)) return out;
  for (const site of readdirSync(dir, { withFileTypes: true })) {
    if (!site.isDirectory()) continue;
    const siteDir = path.join(dir, site.name);
    for (const file of readdirSync(siteDir)) {
      if (!file.endsWith(`.${locale}.json`)) continue;
      const doc = JSON.parse(readFileSync(path.join(siteDir, file), "utf8")) as Doc;
      out.set(String(doc.id), doc);
    }
  }
  return out;
}

const empty = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

/** English is the source; a German document overrides it field by field, like Payload's fallback did. */
export function loadCollection(collection: string, locale: Locale): Doc[] {
  const key = `${collection}:${locale}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const en = readLocale(collection, "en");
  const docs: Doc[] = [];
  if (locale === "en") {
    docs.push(...en.values());
  } else {
    const de = readLocale(collection, locale);
    for (const [id, base] of en) {
      const localized = de.get(id);
      if (!localized) {
        docs.push(base);
        continue;
      }
      const merged: Doc = { ...base };
      for (const [k, v] of Object.entries(localized)) if (!empty(v)) merged[k] = v;
      docs.push(merged);
    }
  }
  for (const d of docs) localizeMedia(d);
  const published = docs.filter((d) => d._status !== "draft");
  cache.set(key, published);
  return published;
}

const idOrSlug = (v: unknown): string[] => {
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return [o.id, o.slug].filter((x) => x !== null && x !== undefined).map(String);
  }
  return v === null || v === undefined ? [] : [String(v)];
};

function matches(doc: Doc, field: string, op: string, raw: string): boolean {
  const value = doc[field];
  const wanted = decodeURIComponent(raw);
  if (op === "equals") return idOrSlug(value).includes(wanted) || String(value) === wanted;
  if (op === "not_equals") return !idOrSlug(value).includes(wanted) && String(value) !== wanted;
  if (op === "in") {
    const set = new Set(wanted.split(",").map((s) => s.trim()));
    const values = Array.isArray(value) ? value.flatMap(idOrSlug) : idOrSlug(value);
    return values.some((v) => set.has(v));
  }
  return true;
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  const sa = a === null || a === undefined ? "" : String(a);
  const sb = b === null || b === undefined ? "" : String(b);
  const da = Date.parse(sa), db = Date.parse(sb);
  if (!Number.isNaN(da) && !Number.isNaN(db) && /\d{4}-\d{2}-\d{2}/.test(sa)) return da - db;
  return sa.localeCompare(sb, undefined, { numeric: true, sensitivity: "base" });
}

export interface ListResult<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** Answers "/collection?where[...]=...&sort=...&limit=..." from the exported files. */
export function queryFiles<T>(apiPath: string, locale: Locale = "en"): ListResult<T> {
  const [rawPath, qs = ""] = apiPath.split("?");
  const collection = rawPath.replace(/^\/+/, "").split("/")[0];
  const params = new URLSearchParams(qs);
  let docs = loadCollection(collection, locale);
  for (const [key, value] of params) {
    const m = /^where\[([\w-]+)\]\[(\w+)\]$/.exec(key);
    if (!m) continue;
    const [, field, op] = m;
    if (field === "site") continue;
    docs = docs.filter((d) => matches(d, field, op, value));
  }
  const sort = params.get("sort");
  if (sort) {
    const desc = sort.startsWith("-");
    const field = desc ? sort.slice(1) : sort;
    docs = [...docs].sort((a, b) => (desc ? -1 : 1) * compare(a[field], b[field]));
  }
  const limit = Number(params.get("limit")) || docs.length || 10;
  const page = docs.slice(0, limit) as unknown as T[];
  return { docs: page, totalDocs: docs.length, limit, page: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false };
}
