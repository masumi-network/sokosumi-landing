// The marketing landing (home, /network, /vision) is authored as static HTML
// in content/landing and rendered through Next with its own CSS inlined, so
// the page stays exactly what was designed. Paths are rewritten to the
// routes and the copied assets.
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
    .replace(/href="vision\.html(#[^"]*)?"/g, (_, h) => `href="/vision${h ?? ""}"`)
    .replace(/url\((["']?)assets\//g, "url($1/landing/assets/");
}

export function loadLanding(key: LandingPageKey): { title: string; description: string; body: string; css: string } {
  const html = read(PAGES[key]);
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim() ?? "Masumi";
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const bodyMatch = /<body[^>]*>([\s\S]*?)<script src="main\.js[^>]*><\/script>\s*<\/body>/.exec(html) ?? /<body[^>]*>([\s\S]*)<\/body>/.exec(html);
  const body = rewrite(bodyMatch?.[1] ?? "");
  const css = rewrite(read("tokens.css") + "\n" + read("styles.css") + (key === "network" ? "\n" + read("network.css") : ""));
  return { title, description, body, css };
}
