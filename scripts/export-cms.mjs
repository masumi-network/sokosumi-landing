#!/usr/bin/env node
// One-off export of the Payload CMS into the repo, so the sites can drop the CMS.
// Writes apps/masumi/content/cms/<collection>/<site>/<slug>.<locale>.json
// and downloads media into apps/masumi/public/cms-media/.
// Usage: node scripts/export-cms.mjs [--out apps/masumi/content/cms]
import { mkdir, writeFile, stat } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";

const CMS = process.env.CMS_URL || "https://payload-production-6f43.up.railway.app";
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "apps/masumi/content/cms";
const MEDIA_DIR = "apps/masumi/public/cms-media";
const COLLECTIONS = process.argv.includes("--collections") ? process.argv[process.argv.indexOf("--collections") + 1].split(",") : ["posts", "pages", "glossary", "use-cases", "industries", "use-case-categories", "guides", "releases", "comparisons", "faqs", "stack-logos", "media"];
const LOCALES = ["en", "de"];

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(60000) });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
    }
  }
}

async function all(collection, locale) {
  const docs = [];
  for (let page = 1; ; page++) {
    const d = await getJson(`${CMS}/api/${collection}?limit=100&page=${page}&depth=2&locale=${locale}&fallback-locale=none`);
    if (!d || !Array.isArray(d.docs)) break;
    docs.push(...d.docs);
    if (!d.hasNextPage) break;
  }
  return docs;
}

const slugOf = (doc) => (doc.slug || doc.name || doc.title || doc.filename || doc.id || "untitled").toString().toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || doc.id;

const mediaSeen = new Map();
function collectMedia(node) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach(collectMedia);
  if (node.url && node.filename && node.mimeType) mediaSeen.set(node.id ?? node.filename, node);
  for (const v of Object.values(node)) collectMedia(v);
}

const summary = {};
await mkdir(OUT, { recursive: true });
for (const c of COLLECTIONS) {
  summary[c] = {};
  for (const locale of LOCALES) {
    let docs;
    try { docs = await all(c, locale); } catch (e) { console.error(`${c} ${locale}: FAILED ${e.message}`); continue; }
    for (const doc of docs) {
      collectMedia(doc);
      const site = doc.site || "shared";
      const dir = path.join(OUT, c, site);
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, `${slugOf(doc)}.${locale}.json`), JSON.stringify(doc, null, 2));
      summary[c][site] = summary[c][site] || { en: 0, de: 0, published: 0 };
      summary[c][site][locale]++;
      if (locale === "en" && (doc._status === "published" || !doc._status)) summary[c][site].published++;
    }
    console.log(`${c.padEnd(20)} ${locale}  ${String(docs.length).padStart(4)} docs`);
  }
}

// media files
await mkdir(MEDIA_DIR, { recursive: true });
let downloaded = 0, skipped = 0, failed = 0;
const index = [];
for (const m of mediaSeen.values()) {
  const url = m.url.startsWith("http") ? m.url : `${CMS}${m.url}`;
  const file = path.join(MEDIA_DIR, m.filename);
  index.push({ id: m.id, filename: m.filename, alt: m.alt ?? "", mimeType: m.mimeType, width: m.width, height: m.height, source: url });
  try {
    const s = await stat(file).catch(() => null);
    if (s && s.size > 0) { skipped++; continue; }
    const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!r.ok || !r.body) { failed++; console.error("media fail", r.status, url); continue; }
    await pipeline(Readable.fromWeb(r.body), createWriteStream(file));
    downloaded++;
  } catch (e) { failed++; console.error("media fail", url, e.message); }
}
await writeFile(path.join(OUT, "media-index.json"), JSON.stringify(index, null, 2));
await writeFile(path.join(OUT, "export-summary.json"), JSON.stringify({ exportedAt: new Date().toISOString(), cms: CMS, collections: summary, media: { total: mediaSeen.size, downloaded, skipped, failed } }, null, 2));
console.log("\nSUMMARY");
for (const [c, sites] of Object.entries(summary)) for (const [site, n] of Object.entries(sites)) console.log(`  ${c.padEnd(20)} ${site.padEnd(9)} en ${String(n.en).padStart(3)}  de ${String(n.de).padStart(3)}  published ${n.published}`);
console.log(`  media: ${mediaSeen.size} referenced, ${downloaded} downloaded, ${skipped} already present, ${failed} failed`);
console.log("EXPORT DONE");
