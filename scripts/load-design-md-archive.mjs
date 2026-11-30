#!/usr/bin/env node
// Loads the archived DESIGN.md analyses (fetched from masumi.network with
// ~/.local/share/codepat/migration-masumi-ai/design-md-archive/fetch.mjs)
// into the Postgres tables the tool now uses, keeping the original ids so
// every /tools/design-md/analysis/<slug> page and API preview link survives.
// Usage: DATABASE_URL=... node scripts/load-design-md-archive.mjs [archive-dir]
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { neon } = require("@neondatabase/serverless");

const DIR = process.argv[2] || path.join(process.env.HOME, ".local/share/codepat/migration-masumi-ai/design-md-archive");
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is not set"); process.exit(1); }
const sql = neon(url);

await sql`CREATE TABLE IF NOT EXISTS design_md_extractions (
  id SERIAL PRIMARY KEY, url TEXT NOT NULL, hostname TEXT NOT NULL, brand TEXT NOT NULL DEFAULT '', name TEXT,
  primary_color TEXT, logo_url TEXT, screenshot_b64 TEXT, screenshot_mime TEXT, design_md TEXT NOT NULL, source TEXT NOT NULL, created_at BIGINT NOT NULL)`;
await sql`CREATE TABLE IF NOT EXISTS design_md_logo_assets (hash TEXT PRIMARY KEY, svg TEXT NOT NULL, created_at BIGINT NOT NULL)`;

// brandKey, same rule as apps/masumi/src/app/tools/design-md/lib/url-guard.ts: the registrable label of the host.
const TWO_LEVEL = new Set(["co.uk", "com.au", "co.jp", "com.br", "co.in", "co.nz", "com.mx", "co.za", "org.uk", "ac.uk", "com.sg", "com.tr", "com.ar", "co.kr", "com.hk"]);
function brandKey(hostname) {
  const parts = String(hostname || "").toLowerCase().replace(/^www\./, "").split(".");
  if (parts.length >= 3 && TWO_LEVEL.has(parts.slice(-2).join("."))) return parts[parts.length - 3];
  return parts.length >= 2 ? parts[parts.length - 2] : parts[0];
}

const index = JSON.parse(await readFile(path.join(DIR, "index.json"), "utf8"));
const existing = new Set((await sql`SELECT id FROM design_md_extractions`).map((r) => Number(r.id)));
let inserted = 0, skipped = 0, failed = 0, logos = 0;
for (const e of index) {
  if (existing.has(Number(e.id))) { skipped++; continue; }
  try {
    const d = JSON.parse(await readFile(path.join(DIR, "entries", `${e.id}.json`), "utf8"));
    const shotPath = path.join(DIR, "screenshots", `${e.id}.jpg`);
    const shot = (await stat(shotPath).catch(() => null)) ? (await readFile(shotPath)).toString("base64") : null;
    const hostname = String(d.hostname || e.hostname).replace(/^www\./, "");
    // logo urls pointed at masumi.network; keep them relative to whatever host serves the tool
    const logoUrl = d.logoUrl ? String(d.logoUrl).replace(/^https?:\/\/[^/]+/, "") : null;
    await sql`INSERT INTO design_md_extractions (id, url, hostname, brand, name, primary_color, logo_url, screenshot_b64, screenshot_mime, design_md, source, created_at)
      VALUES (${Number(e.id)}, ${d.url || e.url}, ${hostname}, ${brandKey(hostname)}, ${d.name ?? e.name ?? null}, ${d.primaryColor ?? e.primaryColor ?? null},
        ${logoUrl}, ${shot}, ${shot ? "image/jpeg" : null}, ${d.designMd || ""}, ${d.source || e.source || "llm"}, ${Number(d.createdAt || e.createdAt || Date.now())})`;
    inserted++;
  } catch (err) { failed++; console.error("fail", e.id, err.message); }
  if ((inserted + skipped + failed) % 200 === 0) console.log(`progress ${inserted + skipped + failed}/${index.length} inserted=${inserted} skipped=${skipped} failed=${failed}`);
}
for (const f of await readdir(path.join(DIR, "logos")).catch(() => [])) {
  if (!f.endsWith(".svg")) continue;
  const svg = await readFile(path.join(DIR, "logos", f), "utf8");
  await sql`INSERT INTO design_md_logo_assets (hash, svg, created_at) VALUES (${f.slice(0, -4)}, ${svg}, ${Date.now()}) ON CONFLICT (hash) DO NOTHING`;
  logos++;
}
await sql`SELECT setval(pg_get_serial_sequence('design_md_extractions', 'id'), (SELECT MAX(id) FROM design_md_extractions))`;
console.log(`LOAD_DONE inserted=${inserted} skipped=${skipped} failed=${failed} logos=${logos}`);
