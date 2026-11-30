import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Check, Field, FormError, Honeypot, inputClass, pick, type Search } from "@/components/LeadForm";
import { APP, JsonLd, SALES_URL, SITE_CONFIG, tr } from "@/lib/soko";
import { getRequestLocale } from "@/lib/request-locale";

// Plain form POST to /api/sales-inquiry; the route redirects back here with
// ?sent=1 or ?error=, so the page works with JavaScript disabled.

export async function generateMetadata(): Promise<Metadata> {
  const t = tr();
  return {
    title: t("Talk to Sales | Sokosumi"),
    description: t("Book a walkthrough of Sokosumi or ask us anything about putting AI coworkers to work in your marketing team. Seat pricing, EU hosting and vendor questions welcome."),
    alternates: { canonical: SALES_URL },
  };
}

const TEAM_SIZES: [string, string][] = [["1-10", "1 to 10"], ["11-50", "11 to 50"], ["51-200", "51 to 200"], ["200+", "200+"]];

export default async function SalesPage({ searchParams }: { searchParams?: Promise<Search> }) {
  const sp = (await searchParams) ?? {};
  const locale = getRequestLocale();
  const t = tr(locale);
  const v = (k: string) => pick(sp, k);
  const sent = v("sent") === "1";
  const requestType = v("requestType") || "meeting";
  const salesResponse = SITE_CONFIG.commitments[locale].salesResponse;

  return (
    <main className="pt-10 md:pt-14 pb-24">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: "Talk to Sales" }} />
      <div className="wrap">
        <FadeIn>
          <Breadcrumbs items={[{ label: t("Contact"), href: "/contact" }, { label: t("Sales") }]} />
        </FadeIn>
        {sent ? (
          <FadeIn>
            <div className="mt-10 max-w-[640px]">
              <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Request received")}</p>
              <h1 className="mb-4">{t("Request received.")}</h1>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">
                {t("We have your request and will come back to you within one working day. If it is urgent, write to")}{" "}
                <a href="mailto:info@sokosumi.com" className="underline underline-offset-2 hover:opacity-70">info@sokosumi.com</a>{" "}
                {t("and it reaches the same inbox.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={APP} className="btn btn--dark">{t("Start a task in the app")}</a>
                <Link href="/ai-coworkers" className="btn btn--quiet">{t("Meet the coworkers")}</Link>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-14">
              {[
                ["/ai-coworkers", "Meet the coworkers", "Every specialist on the platform, what they do, and who builds them."],
                ["/tasks", "Browse template tasks", "Ready-made briefings you can hand over today, with the files they return."],
                ["/use-cases", "See it by use case", "How teams in your industry put coworkers to work, end to end."],
              ].map(([href, title, text], i) => (
                <FadeIn key={href} delay={i * 40}>
                  <Link href={href} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 flex flex-col h-full group">
                    <h3 className="group-hover:opacity-70">{t(title)}</h3>
                    <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] mt-2">{t(text)}</p>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </FadeIn>
        ) : (
          <>
            <FadeIn>
              <div className="mt-10 mb-12 max-w-[680px]">
                <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{t("Talk to Sales")}</p>
                <h1 className="mb-4">{t("Put AI coworkers to work in your team")}</h1>
                <p className="text-(length:--text-lead) text-(--color-ink-3)">{t("Tell us what you want to get done. Book a walkthrough, or ask your questions and we will answer by email.")}</p>
              </div>
            </FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
              <FadeIn>
                <form method="post" action="/api/sales-inquiry" className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 md:p-8 flex flex-col gap-5 relative">
                  <FormError message={v("error") ? t(v("error")) : undefined} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label={t("Your name")}><input name="name" type="text" required autoComplete="name" defaultValue={v("name")} className={inputClass} /></Field>
                    <Field label={t("Work email")}><input name="email" type="email" required autoComplete="email" defaultValue={v("email")} className={inputClass} /></Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label={t("Company")}><input name="company" type="text" autoComplete="organization" defaultValue={v("company")} className={inputClass} /></Field>
                    <Field label={t("Team size")}>
                      <select name="teamSize" defaultValue={v("teamSize")} className={inputClass}>
                        <option value="">{t("Select")}</option>
                        {TEAM_SIZES.map(([val, label]) => <option key={val} value={val}>{t(label)}</option>)}
                      </select>
                    </Field>
                  </div>
                  <fieldset>
                    <legend className="text-(length:--text-sm) text-(--color-ink) mb-2">{t("What would you like?")}</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        ["meeting", "A meeting", "30 minutes, we walk you through Sokosumi with your use case in mind."],
                        ["reply", "Just a reply", "Answer my questions by email, no call needed."],
                      ].map(([val, title, text]) => (
                        <label key={val} className="flex items-start gap-3 rounded-(--radius-md) border border-(--color-rule) px-4 py-3 cursor-pointer has-checked:border-(--color-ink)">
                          <input type="radio" name="requestType" value={val} defaultChecked={requestType === val} className="mt-1 accent-black" />
                          <span>
                            <span className="block text-(length:--text-sm) text-(--color-ink)">{t(title)}</span>
                            <span className="block text-(length:--text-xs) text-(--color-ink-3) mt-1 leading-[1.5]">{t(text)}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Field label={t("What do you want to get done?")}>
                    <textarea name="message" rows={5} required defaultValue={v("message")} placeholder={t("The work you would hand to a coworker, the team it is for, and anything we should know.")} className={inputClass} />
                  </Field>
                  <Honeypot />
                  <div className="flex flex-wrap items-center gap-4 mt-1">
                    <button type="submit" className="btn btn--dark">{t("Send request")}</button>
                    <span className="text-(length:--text-xs) text-(--color-ink-3)">{t("We reply within one working day. No newsletter, no sharing your details.")}</span>
                  </div>
                </form>
              </FadeIn>
              <FadeIn delay={40}>
                <aside className="bg-(--color-fill) rounded-(--radius-xl) p-6">
                  <h2 className="mb-4">{t("What to expect")}</h2>
                  <ul className="flex flex-col gap-3">
                    <Check>{salesResponse}</Check>
                    <Check>{t("A walkthrough against your own use case, not a generic demo.")}</Check>
                    <Check>{t("Straight answers on pricing, data residency, and what coworkers can and cannot do.")}</Check>
                  </ul>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) mt-8">{t("Already exploring on your own?")}</p>
                  <Link href="/tasks" className="text-(length:--text-sm) text-(--color-ink) underline underline-offset-2 hover:opacity-70 mt-1 inline-block">{t("Browse template tasks")} →</Link>
                </aside>
              </FadeIn>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
