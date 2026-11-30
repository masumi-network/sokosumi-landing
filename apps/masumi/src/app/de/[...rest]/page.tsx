// German versions of the ported sections. The English page components
// render as-is; the content loaders read German documents because the
// request locale is set before they run. Dedicated /de folders (blogs,
// glossary, tools, ...) keep taking precedence over this catch-all.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { alternatesFor } from "@/lib/i18n";
import { setRequestLocale } from "@/lib/request-locale";
import * as Compare from "@/app/compare/page";
import * as CompareDetail from "@/app/compare/[slug]/page";
import * as Guides from "@/app/guides/page";
import * as GuideDetail from "@/app/guides/[slug]/page";
import * as UseCases from "@/app/use-cases/page";
import * as UseCaseDetail from "@/app/use-cases/[slug]/page";
import * as Industry from "@/app/use-cases/industries/[slug]/page";
import * as Coworkers from "@/app/ai-coworkers/page";
import * as Coworker from "@/app/ai-coworkers/[slug]/page";
import * as Offer from "@/app/ai-coworkers/[slug]/tasks/[offer]/page";
import * as CmsPage from "@/app/[...slug]/page";

type PageProps = { params: Promise<Record<string, string | string[]>> };
type Mod = { default: (props: PageProps) => unknown; generateMetadata?: (props: PageProps) => Metadata | Promise<Metadata>; metadata?: Metadata };
type Match = { mod: Mod; params: Record<string, string | string[]> };

function resolve(rest: string[]): Match | "english-only" | null {
  const [a, b, c, d] = rest;
  if (a === "legal" || a === "network" || a === "vision") return "english-only";
  if (a === "compare") return rest.length === 1 ? { mod: Compare as unknown as Mod, params: {} } : rest.length === 2 ? { mod: CompareDetail as unknown as Mod, params: { slug: b } } : null;
  if (a === "guides") return rest.length === 1 ? { mod: Guides as unknown as Mod, params: {} } : rest.length === 2 ? { mod: GuideDetail as unknown as Mod, params: { slug: b } } : null;
  if (a === "use-cases") {
    if (rest.length === 1) return { mod: UseCases as unknown as Mod, params: {} };
    if (rest.length === 2) return { mod: UseCaseDetail as unknown as Mod, params: { slug: b } };
    if (rest.length === 3 && b === "industries") return { mod: Industry as unknown as Mod, params: { slug: c } };
    return null;
  }
  if (a === "ai-coworkers") {
    if (rest.length === 1) return { mod: Coworkers as unknown as Mod, params: {} };
    if (rest.length === 2) return { mod: Coworker as unknown as Mod, params: { slug: b } };
    if (rest.length === 4 && c === "tasks") return { mod: Offer as unknown as Mod, params: { slug: b, offer: d } };
    return null;
  }
  return { mod: CmsPage as unknown as Mod, params: { slug: rest } };
}

const props = (m: Match): PageProps => ({ params: Promise.resolve(m.params) });

export async function generateMetadata({ params }: { params: Promise<{ rest: string[] }> }): Promise<Metadata> {
  const { rest } = await params;
  setRequestLocale("de");
  const m = resolve(rest);
  if (!m || m === "english-only") return { title: "Nicht gefunden", robots: { index: false } };
  const base = m.mod.generateMetadata ? await m.mod.generateMetadata(props(m)) : (m.mod.metadata ?? {});
  return { ...base, alternates: alternatesFor("de", `/${rest.join("/")}`) };
}

export default async function GermanPage({ params }: { params: Promise<{ rest: string[] }> }) {
  const { rest } = await params;
  setRequestLocale("de");
  const m = resolve(rest);
  if (m === "english-only") redirect(`/${rest.join("/")}`);
  if (!m) notFound();
  // Server components are plain functions; calling one directly keeps its own params contract.
  return (await m.mod.default(props(m))) as React.ReactElement;
}
