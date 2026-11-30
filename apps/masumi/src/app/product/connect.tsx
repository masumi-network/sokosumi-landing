// Shared pieces of /product/cli and /product/mcp: the two ways to reach
// Sokosumi without the web app. English only: the commands and host menus
// they quote are English.
import type { ReactNode } from "react";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { SIGNUP } from "@/lib/soko";
import { CopyButton } from "./CopyButton";

export const MCP_URL = "https://api.sokosumi.com/mcp";
export const MCP_DOCS = "https://www.masumi.network/dev/sokosumi/mcp";

/** A command or URL with a copy button. Lines starting with # render muted. */
export function Code({ text, copy = true, label }: { text: string; copy?: boolean; label?: string }) {
  return (
    <div className="mt-4">
      {label && <p className="text-(length:--text-sm) text-(--color-ink-3) mb-2">{label}</p>}
      <div className="flex items-start gap-3 bg-black text-white rounded-(--radius-xl) px-5 py-4">
        <pre className="flex-1 min-w-0 whitespace-pre-wrap break-words text-(length:--text-sm) leading-[1.6]">
          <code>
            {text.split("\n").map((l, i) => (
              <span key={i} className={`block ${l.startsWith("#") ? "text-white/50" : ""}`}>{l || " "}</span>
            ))}
          </code>
        </pre>
        {copy && <CopyButton text={text} />}
      </div>
    </div>
  );
}

export function Section({ id, title, sub, children }: { id?: string; title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <FadeIn>
      <section id={id} className="mt-16 max-w-[820px]">
        <h2 className="mb-3">{title}</h2>
        {sub && <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">{sub}</p>}
        {children}
      </section>
    </FadeIn>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-4 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:opacity-70 [&_code]:text-(--color-ink)">{children}</p>;

export function ConnectPage({ title, hero, children, related, band }: {
  title: string;
  hero: { eyebrow: string; heading: string; sub: ReactNode; cta: [string, string]; secondary: [string, string] };
  children: ReactNode;
  related: [string, string][];
  band: { heading: string; subheading: string };
}) {
  return (
    <main className="pt-10 md:pt-14 pb-24">
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: "Product", href: "/product" }, { label: title }]} />
          <div className="mt-10 max-w-[720px]">
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{hero.eyebrow}</p>
            <h1 className="mb-4">{hero.heading}</h1>
            <p className="text-(length:--text-lead) text-(--color-ink-3) [&_code]:text-(--color-ink)">{hero.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={hero.cta[1]} className="btn btn--dark">{hero.cta[0]}</a>
              <a href={hero.secondary[1]} rel={/^https?:/.test(hero.secondary[1]) ? "noopener" : undefined} className="btn btn--quiet">{hero.secondary[0]}</a>
            </div>
          </div>
        </FadeIn>
        {children}
        <FadeIn>
          <section className="mt-16">
            <h2 className="mb-6">Keep reading</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map(([href, label]) => (
                <Link key={href} href={href} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                  <h3 className="group-hover:opacity-70 flex-1">{label}</h3>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">Open →</span>
                </Link>
              ))}
            </div>
          </section>
        </FadeIn>
      </div>
      <RenderBlocks blocks={[{ blockType: "ctaBand", heading: band.heading, subheading: band.subheading, ctaLabel: "Start free", ctaHref: SIGNUP }]} />
    </main>
  );
}
