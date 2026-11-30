// Persistence for the DESIGN.md tool: extraction jobs, saved extractions and
// inline logo assets. Lived in SQLite on a Railway volume; now Postgres on
// Neon so it runs on Vercel. Same functions as before, async.
import { neon } from "@neondatabase/serverless";
import { createHash } from "crypto";
import { brandKey } from "./url-guard";

type Sql = ReturnType<typeof neon>;
let client: Sql | null = null;
let schemaReady: Promise<void> | null = null;

function sql(): Sql {
  if (client) return client;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set; the DESIGN.md tool needs Postgres");
  client = neon(url);
  return client;
}

/** Creates the tables on first use. Each statement is its own request on the HTTP driver. */
async function ready(): Promise<Sql> {
  const q = sql();
  if (!schemaReady) {
    schemaReady = (async () => {
      await q`CREATE TABLE IF NOT EXISTS design_md_jobs (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        force BOOLEAN NOT NULL DEFAULT FALSE,
        status TEXT NOT NULL,
        extraction_id INTEGER,
        result_md TEXT,
        result_source TEXT,
        error TEXT,
        created_at BIGINT NOT NULL,
        started_at BIGINT,
        finished_at BIGINT
      )`;
      await q`CREATE INDEX IF NOT EXISTS design_md_jobs_status_created ON design_md_jobs (status, created_at)`;
      await q`CREATE TABLE IF NOT EXISTS design_md_extractions (
        id SERIAL PRIMARY KEY,
        url TEXT NOT NULL,
        hostname TEXT NOT NULL,
        brand TEXT NOT NULL DEFAULT '',
        name TEXT,
        primary_color TEXT,
        logo_url TEXT,
        screenshot_b64 TEXT,
        screenshot_mime TEXT,
        design_md TEXT NOT NULL,
        source TEXT NOT NULL,
        created_at BIGINT NOT NULL
      )`;
      await q`CREATE INDEX IF NOT EXISTS design_md_extractions_created ON design_md_extractions (created_at DESC)`;
      await q`CREATE INDEX IF NOT EXISTS design_md_extractions_brand ON design_md_extractions (brand)`;
      await q`CREATE INDEX IF NOT EXISTS design_md_extractions_url ON design_md_extractions (url)`;
      await q`CREATE TABLE IF NOT EXISTS design_md_logo_assets (
        hash TEXT PRIMARY KEY,
        svg TEXT NOT NULL,
        created_at BIGINT NOT NULL
      )`;
    })().catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  await schemaReady;
  return q;
}

// ---- jobs -----------------------------------------------------------------

export type JobStatus = "queued" | "running" | "done" | "failed";
export type Job = {
  id: string;
  url: string;
  force: boolean;
  status: JobStatus;
  extractionId: number | null;
  resultMd: string | null;
  resultSource: string | null;
  error: string | null;
  createdAt: number;
  startedAt: number | null;
  finishedAt: number | null;
};
type JobRow = Record<string, unknown>;
const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const rowToJob = (r: JobRow): Job => ({
  id: String(r.id),
  url: String(r.url),
  force: Boolean(r.force),
  status: r.status as JobStatus,
  extractionId: num(r.extraction_id),
  resultMd: (r.result_md as string | null) ?? null,
  resultSource: (r.result_source as string | null) ?? null,
  error: (r.error as string | null) ?? null,
  createdAt: Number(r.created_at),
  startedAt: num(r.started_at),
  finishedAt: num(r.finished_at),
});

export async function enqueueJob(url: string, force: boolean): Promise<string> {
  const q = await ready();
  const id = crypto.randomUUID();
  await q`INSERT INTO design_md_jobs (id, url, force, status, created_at) VALUES (${id}, ${url}, ${force}, 'queued', ${Date.now()})`;
  return id;
}

/** Claims the oldest queued job in one statement, so parallel workers never take the same one. */
export async function claimNextJob(): Promise<Job | null> {
  const q = await ready();
  const rows = (await q`UPDATE design_md_jobs SET status = 'running', started_at = ${Date.now()}
    WHERE id = (SELECT id FROM design_md_jobs WHERE status = 'queued' ORDER BY created_at ASC LIMIT 1 FOR UPDATE SKIP LOCKED)
      AND status = 'queued'
    RETURNING *`) as JobRow[];
  return rows[0] ? rowToJob(rows[0]) : null;
}

export async function completeJob(id: string, extractionId: number | null, resultMd: string, resultSource: string): Promise<void> {
  const q = await ready();
  await q`UPDATE design_md_jobs SET status = 'done', extraction_id = ${extractionId}, result_md = ${resultMd}, result_source = ${resultSource}, finished_at = ${Date.now()} WHERE id = ${id}`;
}

export async function failJob(id: string, error: string): Promise<void> {
  const q = await ready();
  await q`UPDATE design_md_jobs SET status = 'failed', error = ${error.slice(0, 2000)}, finished_at = ${Date.now()} WHERE id = ${id}`;
}

export async function getJob(id: string): Promise<Job | null> {
  const q = await ready();
  const rows = (await q`SELECT * FROM design_md_jobs WHERE id = ${id}`) as JobRow[];
  return rows[0] ? rowToJob(rows[0]) : null;
}

/** Jobs left in 'running' by a process that died go back to the queue. */
export async function resetOrphanedRunning(): Promise<number> {
  const q = await ready();
  const rows = (await q`UPDATE design_md_jobs SET status = 'queued', started_at = NULL WHERE status = 'running' RETURNING id`) as JobRow[];
  return rows.length;
}

export async function failStaleRunning(maxAgeMs: number): Promise<number> {
  const q = await ready();
  const rows = (await q`UPDATE design_md_jobs SET status = 'failed', error = 'Job timed out', finished_at = ${Date.now()}
    WHERE status = 'running' AND started_at < ${Date.now() - maxAgeMs} RETURNING id`) as JobRow[];
  return rows.length;
}

// ---- extractions ---------------------------------------------------------

export type SavedExtraction = {
  id: number;
  url: string;
  hostname: string;
  name: string | null;
  primaryColor: string | null;
  logoUrl: string | null;
  hasScreenshot: boolean;
  source: string;
  createdAt: number;
};
export type SavedExtractionFull = SavedExtraction & { designMd: string };

const LIST = `id, url, hostname, name, primary_color, logo_url, (screenshot_b64 IS NOT NULL) AS has_screenshot, source, created_at`;
type ExtractionRow = Record<string, unknown>;
const rowToExtraction = (r: ExtractionRow): SavedExtraction => ({
  id: Number(r.id),
  url: String(r.url),
  hostname: String(r.hostname),
  name: (r.name as string | null) ?? null,
  primaryColor: (r.primary_color as string | null) ?? null,
  logoUrl: (r.logo_url as string | null) ?? null,
  hasScreenshot: Boolean(r.has_screenshot),
  source: String(r.source),
  createdAt: Number(r.created_at),
});
const rowToFull = (r: ExtractionRow): SavedExtractionFull => ({ ...rowToExtraction(r), designMd: String(r.design_md) });

export async function saveExtraction(input: {
  url: string;
  name: string | null;
  primaryColor: string | null;
  logoUrl: string | null;
  screenshot: { mime: string; base64: string } | null;
  designMd: string;
  source: string;
}): Promise<number> {
  const q = await ready();
  let hostname: string;
  try {
    hostname = new URL(input.url).hostname.replace(/^www\./, "");
  } catch {
    hostname = input.url;
  }
  const rows = (await q`INSERT INTO design_md_extractions
      (url, hostname, brand, name, primary_color, logo_url, screenshot_b64, screenshot_mime, design_md, source, created_at)
    VALUES (${input.url}, ${hostname}, ${brandKey(hostname)}, ${input.name}, ${input.primaryColor}, ${input.logoUrl},
      ${input.screenshot?.base64 ?? null}, ${input.screenshot?.mime ?? null}, ${input.designMd}, ${input.source}, ${Date.now()})
    RETURNING id`) as ExtractionRow[];
  return Number(rows[0].id);
}

/** Newest LLM extraction per brand, so the gallery shows different companies. */
export async function getRecent(limit = 12): Promise<SavedExtraction[]> {
  const q = await ready();
  const rows = (await q.query(
    `SELECT ${LIST} FROM design_md_extractions
     WHERE id IN (SELECT MAX(id) FROM design_md_extractions WHERE source = 'llm' GROUP BY brand)
     ORDER BY created_at DESC LIMIT $1`,
    [limit],
  )) as ExtractionRow[];
  return rows.map(rowToExtraction);
}

/** Persistent cache: the latest LLM result for a URL that is younger than maxAgeMs. */
export async function getRecentByUrl(url: string, maxAgeMs: number): Promise<SavedExtractionFull | null> {
  const q = await ready();
  const rows = (await q.query(
    `SELECT ${LIST}, design_md FROM design_md_extractions
     WHERE url = $1 AND created_at > $2 AND source = 'llm' ORDER BY created_at DESC LIMIT 1`,
    [url, Date.now() - maxAgeMs],
  )) as ExtractionRow[];
  return rows[0] ? rowToFull(rows[0]) : null;
}

export async function getAll(limit = 100): Promise<SavedExtraction[]> {
  const q = await ready();
  const rows = (await q.query(
    `SELECT ${LIST} FROM design_md_extractions
     WHERE id IN (SELECT MAX(id) FROM design_md_extractions WHERE source = 'llm' GROUP BY brand)
     ORDER BY created_at DESC LIMIT $1`,
    [limit],
  )) as ExtractionRow[];
  return rows.map(rowToExtraction);
}

export async function getById(id: number): Promise<SavedExtractionFull | null> {
  const q = await ready();
  const rows = (await q.query(`SELECT ${LIST}, design_md FROM design_md_extractions WHERE id = $1`, [id])) as ExtractionRow[];
  return rows[0] ? rowToFull(rows[0]) : null;
}

export async function getScreenshot(id: number): Promise<{ buffer: Buffer; mime: string } | null> {
  const q = await ready();
  const rows = (await q`SELECT screenshot_b64, screenshot_mime FROM design_md_extractions WHERE id = ${id}`) as ExtractionRow[];
  const r = rows[0];
  if (!r || !r.screenshot_b64) return null;
  return { buffer: Buffer.from(String(r.screenshot_b64), "base64"), mime: (r.screenshot_mime as string | null) ?? "image/jpeg" };
}

/** Stores an inline SVG logo under a content hash and returns the hash. */
export async function saveLogoAsset(svg: string): Promise<string> {
  const q = await ready();
  const hash = createHash("sha256").update(svg).digest("hex").slice(0, 32);
  await q`INSERT INTO design_md_logo_assets (hash, svg, created_at) VALUES (${hash}, ${svg}, ${Date.now()}) ON CONFLICT (hash) DO NOTHING`;
  return hash;
}

export async function getLogoAsset(hash: string): Promise<string | null> {
  const q = await ready();
  const rows = (await q`SELECT svg FROM design_md_logo_assets WHERE hash = ${hash}`) as ExtractionRow[];
  return rows[0] ? String(rows[0].svg) : null;
}
