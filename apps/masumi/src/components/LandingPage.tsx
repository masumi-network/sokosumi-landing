import Script from "next/script";
import { loadLanding, type LandingPageKey } from "@/lib/landing";

/** One of the designed landing pages: its <main>, with the landing's script for the hero shots and reveals. */
export function LandingPage({ page }: { page: LandingPageKey }) {
  const { body } = loadLanding(page);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      <div className={` landing landing-- ${page}${page === "network" ? " page-network" : ""}`} dangerouslySetInnerHTML={{ __html: body }} />
      <Script src="/landing/main.js" strategy="afterInteractive" />
    </>
  );
}
