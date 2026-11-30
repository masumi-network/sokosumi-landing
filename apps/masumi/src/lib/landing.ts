// The marketing landing (home, /network, /vision) is authored as static HTML
// in content/landing and rendered through Next, so the page stays exactly
// what was designed. Its CSS is global (globals.css imports it), and its
// header and footer are the shared SiteHeader and SiteFooter, so only the
// <main> is taken from the file. Paths are rewritten to the routes and the
// copied assets.
import { readFileSync } from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content", "landing");
const read = (f: string) => readFileSync(path.join(DIR, f), "utf8");

const PAGES = { home: "index.html", network: "network.html", vision: "vision.html" } as const;
export type LandingPageKey = keyof typeof PAGES;

function rewrite(s: string): string {
  return s
    .replace(/(src|href)="assets\//g, '$1="/landing/assets/')
    .replace(/href="index\.html(#[^"]*)?"/g, (_, h) => `href="/${h ?? ""}"`)
    .replace(/href="network\.html(#[^"]*)?"/g, (_, h) => `href="/network${h ?? ""}"`)
    .replace(/href="vision\.html(#[^"]*)?"/g, (_, h) => `href="/vision${h ?? ""}"`);
}

export function loadLanding(key: LandingPageKey): { title: string; description: string; body: string } {
  const html = read(PAGES[key]);
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim() ?? "Masumi";
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const sprite = /<svg class="sprite"[\s\S]*?<\/svg>/.exec(html)?.[0] ?? "";
  const main = /<main[\s\S]*?<\/main>/.exec(html)?.[0] ?? "";
  return { title, description, body: rewrite(sprite + main) };
}
