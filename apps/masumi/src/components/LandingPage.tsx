import Script from "next/script";
import { loadLanding, type LandingPageKey } from "@/lib/landing";

/** One of the designed landing pages. The CSS rides inline so it wins over the app's global styles on these routes only. */
export function LandingPage({ page }: { page: LandingPageKey }) {
  const { body, css } = loadLanding(page);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      <div className={`landing landing--${page}${page === "network" ? " page-network" : ""}`} dangerouslySetInnerHTML={{ __html: body }} />
      <Script src="/landing/main.js" strategy="afterInteractive" />
    </>
  );
}
