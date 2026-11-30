import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@summation/shared";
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
      <Header product="masumi" />
      <main className="pt-[120px] pb-24">
        <div className="max-w-[720px] mx-auto px-4 md:px-8">
          <Breadcrumbs items={[{ label: "Legal", href: "/legal" }, { label: doc.title }]} />
          <h1 className="mt-10 text-[32px] md:text-[40px] font-normal tracking-[-0.4px] leading-[1.2] text-black mb-12">{doc.title}</h1>
          <article
            className="prose prose-neutral max-w-none text-[16px] text-[#333] leading-[1.7] [&_h2]:text-[20px] [&_h2]:font-medium [&_h2]:text-black [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-[17px] [&_h3]:font-medium [&_h3]:text-black [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_a]:text-[#FA008C] [&_a]:underline [&_table]:w-full [&_table]:text-[14px] [&_td]:border [&_td]:border-black/10 [&_td]:p-2 [&_th]:border [&_th]:border-black/10 [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: doc.html }}
          />
        </div>
      </main>
      <Footer product="masumi" />
    </>
  );
}
