import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getById } from "../../lib/store";
import { parseDesignMd } from "../../lib/design-md";
import { analysisTitle, archiveBySlug, archivePath, isGone, isIndexable, listArchive, relatedTo } from "../../lib/archive";
import { CopyDownload } from "../CopyDownload";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = isGone(slug) ? null : await archiveBySlug(slug).catch(() => null);
  if (!entry) return { title: "Analysis not found", robots: { index: false } };
  const name = entry.name || entry.hostname;
  const description = `Download ${name}'s extracted colors, typography and component guidance as a DESIGN.md file for AI coding tools. Unofficial, captured from ${entry.hostname}.`;
  return {
    title: analysisTitle(name),
    description: description.slice(0, 160),
    alternates: { canonical: archivePath(entry) },
    robots: isIndexable(entry) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: `${name} design system`, description: `Extracted from ${entry.hostname}`, type: "article" },
  };
}

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <li className="flex items-center gap-3 text-[13px]">
      <span className="w-8 h-8 rounded-md border border-black/10 shrink-0" style={{ background: value }} />
      <span className="min-w-0"><span className="block text-black truncate">{name}</span><span className="block text-[#999] font-mono text-[12px]">{value}</span></span>
    </li>
  );
}

export default async function AnalysisPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (isGone(slug)) notFound();
  const entry = await archiveBySlug(slug).catch(() => null);
  if (!entry) notFound();
  if (entry.slug !== slug.toLowerCase()) permanentRedirect(archivePath(entry));
  const full = await getById(entry.id);
  if (!full) notFound();
  const system = parseDesignMd(full.designMd);
  const fm = system.frontmatter;
  const name = fm.name || entry.name || entry.hostname;
  const colors = Object.entries(fm.colors ?? {}).filter(([, v]) => typeof v === "string" && /^#|^rgb|^hsl/.test(v));
  const fonts = [...new Set(Object.values(fm.typography ?? {}).map((t) => t?.fontFamily).filter(Boolean))] as string[];
  const all = await listArchive().catch(() => [] as typeof entry[]);
  const related = relatedTo(all, entry);
  const created = new Date(entry.createdAt);
  const month = Number.isNaN(created.getTime()) ? null : created.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const siteUrl = full.url || `https://${entry.hostname}/`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${name} DESIGN.md`,
    headline: `${name} design system as DESIGN.md`,
    encodingFormat: "text/markdown",
    isBasedOn: siteUrl,
    about: { "@type": "Organization", name, url: siteUrl },
    ...(month ? { dateCreated: created.toISOString().slice(0, 10) } : {}),
    isPartOf: { "@type": "WebPage", name: "DESIGN.md Generator", url: "/tools/design-md" },
  };
  return (
    <>
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[1100px] mx-auto px-4 md:px-8">
          <Breadcrumbs items={[{ label: "Tools", href: "/tools" }, { label: "DESIGN.md generator", href: "/tools/design-md" }, { label: name }]} />
          <header className="mt-10 flex flex-col md:flex-row md:items-end gap-6 md:gap-10">
            <div className="flex items-center gap-4 min-w-0">
              {entry.logoUrl ? (
                <img src={`/tools/design-md/api/logos/${entry.id}`} alt="" className="w-12 h-12 rounded-xl object-contain bg-white border border-black/10 p-1" />
              ) : (
                <span className="w-12 h-12 rounded-xl" style={{ background: entry.primaryColor ?? "#eee" }} />
              )}
              <div className="min-w-0">
                <p className="text-[11px] text-[#999] uppercase tracking-[0.18em] font-mono">DESIGN.md · Analysis{month ? ` · ${month}` : ""}</p>
                <h1 className="text-[32px] md:text-[44px] font-normal tracking-[-1px] leading-[1.1] text-black truncate">{name}</h1>
                <a href={siteUrl} rel="noopener noreferrer nofollow" className="text-[14px] text-[#FA008C] underline underline-offset-2">{entry.hostname}</a>
              </div>
            </div>
            <div className="md:ml-auto"><CopyDownload text={full.designMd} filename={`${entry.slug}-DESIGN.md`} /></div>
          </header>

          <p className="mt-8 text-[15px] text-[#555] max-w-[720px] leading-[1.6]">
            An unofficial design system extracted from {entry.hostname}: colors, typography and component guidance in one Markdown file your AI coding tools can read.
            {" "}Want one for your own site? <Link href="/tools/design-md" className="text-[#FA008C] underline underline-offset-2">Generate it free</Link>.
          </p>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 items-start">
            <section>
              <h2 className="text-[20px] font-medium text-black mb-4">The file</h2>
              <pre className="bg-[#0c0c0c] text-[#e8e8e8] text-[12.5px] leading-[1.6] p-5 rounded-xl overflow-x-auto max-h-[720px] whitespace-pre-wrap">{full.designMd}</pre>
            </section>
            <aside className="flex flex-col gap-10">
              {entry.hasScreenshot && (
                <section>
                  <h2 className="text-[13px] uppercase tracking-[0.14em] text-[#999] font-mono mb-3">Captured page</h2>
                  <img src={`/tools/design-md/api/screenshots/${entry.id}`} alt={`${name} website`} className="w-full h-auto border border-black/10 rounded-lg" loading="lazy" />
                </section>
              )}
              {colors.length > 0 && (
                <section>
                  <h2 className="text-[13px] uppercase tracking-[0.14em] text-[#999] font-mono mb-3">{colors.length} colors</h2>
                  <ul className="grid grid-cols-2 gap-3">{colors.slice(0, 12).map(([k, v]) => <Swatch key={k} name={k} value={v} />)}</ul>
                </section>
              )}
              {fonts.length > 0 && (
                <section>
                  <h2 className="text-[13px] uppercase tracking-[0.14em] text-[#999] font-mono mb-3">Typography</h2>
                  <ul className="flex flex-col gap-1 text-[14px] text-black">{fonts.map((f) => <li key={f}>{f}</li>)}</ul>
                </section>
              )}
            </aside>
          </div>

          {related.length > 0 && (
            <section className="mt-20">
              <h2 className="text-[20px] font-medium text-black mb-6">More analyses</h2>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={archivePath(r)} className="flex items-center gap-3 border border-black/[0.06] bg-white p-3 hover:border-black/20">
                      <span className="w-8 h-8 rounded-md shrink-0" style={{ background: r.primaryColor ?? "#eee" }} />
                      <span className="min-w-0"><span className="block text-[14px] text-black truncate">{r.name || r.hostname}</span><span className="block text-[12px] text-[#999] truncate">{r.hostname}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[14px]"><Link href="/tools/design-md/gallery" className="text-[#FA008C] underline underline-offset-2">Browse the whole gallery</Link></p>
            </section>
          )}
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Footer product="masumi" />
    </>
  );
}
