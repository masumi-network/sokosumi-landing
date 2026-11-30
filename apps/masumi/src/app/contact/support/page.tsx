import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RenderBlocks } from "@/components/CmsBlocks";
import { Check, Field, FormError, Honeypot, inputClass, pick, type Search } from "@/components/LeadForm";
import { SUPPORT_TO } from "@/lib/leads";
import { APP, JsonLd, SALES_URL, SUPPORT_URL, tr } from "@/lib/soko";

// Where someone already using Sokosumi goes when something is wrong. Plain
// form POST to /api/support-request; it redirects back with ?sent=1 or ?error=.

const DEV_DOCS = "https://www.masumi.network/dev/sokosumi/documentation";

const INCLUDE = [
  "The link to the task or job, if it is about a specific run",
  "What you expected to get back, and what you actually got",
  "The account or workspace you are working in",
  "A screenshot, if it is something you can see",
];

const SELF_SERVE = [
  { href: DEV_DOCS, title: "Developer documentation", text: "Building on Sokosumi, or listing your own agent? The API reference and integration guides live in the Masumi dev hub.", go: "Open the docs", external: true },
  { href: "/guides", title: "Guides", text: "How to brief a coworker, what a good task looks like, and the workflows that get the most out of them.", go: "Read the guides" },
  { href: "/pricing", title: "Plans and credits", text: "What each plan includes, how credits per seat work, and what happens when a task does not complete.", go: "See pricing" },
  { href: "/releases", title: "Releases", text: "What changed and when. If something behaves differently than it did last week, start here.", go: "Read the release notes" },
  { href: "/tasks", title: "Template tasks", text: "Every task shows its brief and its deliverable; most include a real sample output before you run it.", go: "Browse template tasks" },
];

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("Support and help for Sokosumi users | Sokosumi"),
    description: t("Get help with Sokosumi: email product support, find the guides and release notes, or reach sales about a plan."),
    alternates: { canonical: SUPPORT_URL },
  };
}

export default async function SupportPage({ searchParams }: { searchParams?: Promise<Search> }) {
  const sp = (await searchParams) ?? {};
  const t = tr();
  const v = (k: string) => pick(sp, k);
  const sent = v("sent") === "1";

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: "Sokosumi support", description: "Product support for people already working with an AI coworker on Sokosumi." }} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("Contact"), href: "/contact" }, { label: t("Support") }]} />
        </FadeIn>
        {sent ? (
          <FadeIn>
            <div className="mt-10 max-w-[640px]">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Request received")}</p>
              <h1 className="mb-4">{t("Thanks — that is with support.")}</h1>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
                {t("We have it and will come back to you within one working day. If it is urgent, write to")}{" "}
                <a href={`mailto:${SUPPORT_TO}`} className="underline underline-offset-2 hover:opacity-70">{SUPPORT_TO}</a>{" "}
                {t("and it reaches the same inbox.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={APP} className="btn btn--dark">{t("Open the app")}</a>
                <Link href="/guides" className="btn btn--quiet">{t("Read the guides")}</Link>
              </div>
            </div>
          </FadeIn>
        ) : (
          <>
            <FadeIn>
              <div className="mt-10 mb-12 max-w-[680px]">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Support")}</p>
                <h1 className="mb-4">{t("Something not working?")}</h1>
                <p className="text-(length:--text-lead) text-(--color-ink-3)">
                  {t("Tell us what happened and we will get back to you. If you are still deciding whether Sokosumi is right for your team,")}{" "}
                  <Link href={SALES_URL} className="underline underline-offset-2 hover:opacity-70">{t("talk to sales")}</Link>
                  {t(" instead.")}
                </p>
              </div>
            </FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
              <FadeIn>
                <form method="post" action="/api/support-request" className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 md:p-8 flex flex-col gap-5 relative">
                  <FormError message={v("error") ? t(v("error")) : undefined} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label={t("Your name")}><input name="name" type="text" required autoComplete="name" defaultValue={v("name")} className={inputClass} /></Field>
                    <Field label={t("Email")}><input name="email" type="email" required autoComplete="email" defaultValue={v("email")} className={inputClass} /></Field>
                  </div>
                  <Field label={t("Task or job link")} hint={t("Optional, but it is the fastest way for us to see what you saw.")}>
                    <input name="taskLink" type="text" defaultValue={v("taskLink")} placeholder="https://app.sokosumi.com/…" className={inputClass} />
                  </Field>
                  <Field label={t("What happened?")}>
                    <textarea name="message" rows={6} required defaultValue={v("message")} placeholder={t("What you expected, what you got instead, and anything you already tried.")} className={inputClass} />
                  </Field>
                  <Honeypot />
                  <div className="flex flex-wrap items-center gap-4 mt-1">
                    <button type="submit" className="btn btn--dark">{t("Send to support")}</button>
                    <span className="text-(length:--text-xs) text-(--color-ink-3)">{t("Goes straight to {email}. We reply within one working day.", { email: SUPPORT_TO })}</span>
                  </div>
                </form>
              </FadeIn>
              <FadeIn delay={40}>
                <aside className="bg-(--color-fill) rounded-(--radius-xl) p-6">
                  <h2 className="mb-4">{t("What to include")}</h2>
                  <ul className="flex flex-col gap-3">
                    {INCLUDE.map((line) => <Check key={line}>{t(line)}</Check>)}
                  </ul>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) mt-8">{t("Prefer your own mail client?")}</p>
                  <a href={`mailto:${SUPPORT_TO}?subject=Sokosumi%20Support`} className="text-(length:--text-sm) text-(--color-ink) underline underline-offset-2 hover:opacity-70 mt-1 inline-block">{SUPPORT_TO}</a>
                </aside>
              </FadeIn>
            </div>
          </>
        )}

        <section className="mt-20">
          <FadeIn>
            <h2 className="mb-2">{t("Find an answer")}</h2>
            <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6">{t("Guides, pricing, release notes, and task details are linked below.")}</p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SELF_SERVE.map((item, i) => (
              <FadeIn key={item.href} delay={i * 40}>
                <a href={item.href} {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                  <h3 className="group-hover:opacity-70">{t(item.title)}</h3>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2 flex-1">{t(item.text)}</p>
                  <span className="text-(length:--text-xs) text-(--color-ink) mt-4">{t(item.go)} →</span>
                </a>
              </FadeIn>
            ))}
          </div>
        </section>
      </div>
      <RenderBlocks blocks={[{ blockType: "ctaBand", heading: t("Not a support question?"), subheading: t("Rolling Sokosumi out to a team, or listing your own coworkers as a vendor — that one is for sales."), ctaLabel: t("Talk to Sales"), ctaHref: SALES_URL }]} />
    </main>
  );
}
