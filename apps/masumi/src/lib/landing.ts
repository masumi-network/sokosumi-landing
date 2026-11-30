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

/** The site map in the footer: the landing files only know their own three pages, the rest of the site lives in Next. */
const FOOTER_COLUMNS: [string, [string, string][]][] = [
  ["Product", [["Workspace", "/#workspace"], ["Agent Network", "/network"], ["AI Coworkers", "/ai-coworkers"], ["Pricing", "https://www.sokosumi.com/pricing"], ["Log in", "https://app.sokosumi.com/signin"], ["Get started", "https://app.sokosumi.com/signup"]]],
  ["Resources", [["Guides", "/guides"], ["Blog", "/blogs"], ["Use cases", "/use-cases"], ["Compare", "/compare"], ["Glossary", "/glossary"], ["Releases", "/releases"]]],
  ["Tools & developers", [["Free tools", "/tools"], ["DESIGN.md generator", "/tools/design-md"], ["DESIGN.md gallery", "/tools/design-md/gallery"], ["API docs", "/docs/api"], ["x402", "/x402"], ["Developers", "https://app.sokosumi.com/developer"], ["GitHub", "https://github.com/masumi-network"]]],
  ["Company", [["Vision", "/vision"], ["Press", "/press"], ["Contact", "/contact"], ["Legal", "/legal"], ["Imprint", "/imprint"], ["Privacy", "/privacy"]]],
];

const footerColumns = FOOTER_COLUMNS.map(
  ([title, links]) => `<div><h2>${title}</h2><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div>`,
).join("");

/** Drops the six-link footer nav for the column site map and adds Tools to the header. */
function addSiteMap(body: string): string {
  return body
    .replace(/<nav aria-label="Footer">[\s\S]*?<\/nav>/, "")
    .replace(/(<div class="foot__top">[\s\S]*?<\/div>)/, `$1<div class="foot__cols">${footerColumns}</div>`)
    .replace(/(<li><a href="\/vision">Vision<\/a><\/li>)/, '$1<li><a href="/tools">Tools</a></li>');
}

export function loadLanding(key: LandingPageKey): { title: string; description: string; body: string; css: string } {
  const html = read(PAGES[key]);
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim() ?? "Masumi";
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const bodyMatch = /<body[^>]*>([\s\S]*?)<script src="main\.js[^>]*><\/script>\s*<\/body>/.exec(html) ?? /<body[^>]*>([\s\S]*)<\/body>/.exec(html);
  const body = addSiteMap(rewrite(bodyMatch?.[1] ?? ""));
  const css = rewrite(read("tokens.css") + "\n" + read("styles.css") + "\n" + read("footer.css") + (key === "network" ? "\n" + read("network.css") : ""));
  return { title, description, body, css };
}
