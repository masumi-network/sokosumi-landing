import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LEGAL_ORDER, getLegalDoc } from "@/lib/legal";

export function generateStaticParams() {
  return LEGAL_ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) return { title: "Not found" };
  return { title: doc.title, alternates: { canonical: `/legal/${doc.slug}` } };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();
  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <Breadcrumbs items={[{ label: "Legal", href: "/legal" }, { label: doc.title }]} />
          <h1 className="mt-10 mb-12">{doc.title}</h1>
          <article
            className="prose prose-neutral max-w-none text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] [&_h2]:text-[20px] [&_h2]:font-medium [&_h2]:text-(--color-ink) [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-[17px] [&_h3]:font-medium [&_h3]:text-(--color-ink) [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_a]:text-(--color-ink) [&_a]:underline [&_table]:w-full [&_table]:text-[14px] [&_td]:border [&_td]:border-black/10 [&_td]:p-2 [&_th]:border [&_th]:border-black/10 [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: doc.html }}
          />
        </div>
      </main>
    </>
  );
}
