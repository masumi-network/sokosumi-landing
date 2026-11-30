"use client";
// Open Graph checker client, ported from assets/og-checker.js. The server
// fetches and judges; this renders six platform imitations plus the HTML tab.
import { useEffect, useState } from "react";
import { useEmailGate } from "../EmailGate";
import { CheckReport, Source, Tabs, UrlBar, getJson, normalise, type Check } from "../Checks";
import { cardCls } from "../ui";

type Preview = {
  host: string; url: string; title: string; description: string; siteName: string; image: string; themeColor: string;
  twitter: { card: string; large: boolean; title: string; description: string; image: string };
};
type Report = { url: string; finalUrl: string; redirected: boolean; checks: Check[]; preview: Preview; html: string };

const TABS: [string, string][] = [["facebook", "Facebook"], ["x", "X"], ["linkedin", "LinkedIn"], ["whatsapp", "WhatsApp"], ["slack", "Slack"], ["discord", "Discord"], ["html", "HTML tags"]];
const NOTES: Record<string, string> = {
  facebook: "Facebook crops to 1.91:1 and shows one line of description on desktop, less on mobile.",
  linkedin: "LinkedIn reads og: only and ignores twitter: entirely. An og:image under 401px wide gets a small thumbnail instead of this card.",
  whatsapp: "WhatsApp only shows the large image when og:image is at least 300px wide and under about 600 KB. Below that it falls back to a small square thumbnail.",
  slack: "Slack leads with og:site_name and shows up to three lines of description. The image sits under the text, not above it.",
  discord: "Discord shows the most text of any platform, up to four lines, and tints the left rule with the page's theme-color. Without one it uses its own blurple.",
};

function Img({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState("");
  const failed = failedSrc === src;
  if (!src || failed) return <div className={`bg-(--color-fill-2) text-(length:--text-xs) text-(--color-ink-3) flex items-center justify-center ${className}`}>{src ? "Image failed to load" : "No image"}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} className={`object-cover ${className}`} />;
}

const host = "text-(length:--text-xs) text-(--color-ink-3) truncate";
const title = "text-(length:--text-sm) text-(--color-ink) line-clamp-2";
const desc = "text-(length:--text-xs) text-(--color-ink-3) line-clamp-1";

function Card({ tab, p }: { tab: string; p: Preview }) {
  const frame = "border border-(--color-rule) rounded-(--radius-md) overflow-hidden bg-white max-w-[520px]";
  switch (tab) {
    case "facebook":
      return <article className={frame}><Img src={p.image} alt={p.title} className="w-full aspect-[1.91/1]" /><div className="p-3 bg-(--color-fill)"><p className={host}>{p.host}</p><p className={title}>{p.title || "Untitled"}</p>{p.description && <p className={desc}>{p.description}</p>}</div></article>;
    case "x": {
      const t = p.twitter;
      if (!t.large) return <article className={`${frame} flex`}><Img src={t.image} alt={t.title} className="w-28 h-28 shrink-0" /><div className="p-3 min-w-0"><p className={host}>{p.host}</p><p className={title}>{t.title || "Untitled"}</p>{t.description && <p className={desc}>{t.description}</p>}</div></article>;
      return <article className={`${frame} relative`}><Img src={t.image} alt={t.title} className="w-full aspect-[1.91/1]" /><span className="absolute left-3 bottom-3 bg-black/70 text-white text-(length:--text-xs) px-2 py-0.5 rounded-(--radius-sm)">{p.host}</span></article>;
    }
    case "linkedin":
      return <article className={frame}><Img src={p.image} alt={p.title} className="w-full aspect-[1.91/1]" /><div className="p-3 bg-(--color-fill)"><p className={title}>{p.title || "Untitled"}</p>{p.description && <p className={desc}>{p.description}</p>}<p className={host}>{p.host}</p></div></article>;
    case "whatsapp":
      return <article className={`${frame} bg-(--color-fill) p-2`}><div className="rounded-(--radius-sm) overflow-hidden bg-white"><Img src={p.image} alt={p.title} className="w-full aspect-[1.91/1]" /><div className="p-3"><p className={title}>{p.title || "Untitled"}</p>{p.description && <p className={desc}>{p.description}</p>}<p className={host}>{p.host}</p></div></div><p className="text-(length:--text-xs) text-(--color-ink-3) mt-2 truncate">{p.url}</p></article>;
    case "slack":
      return <article className="border-l-4 border-(--color-rule) pl-3 max-w-[520px]"><p className={host}>{p.siteName || p.host}</p><p className={title}>{p.title || "Untitled"}</p>{p.description && <p className="text-(length:--text-xs) text-(--color-ink-3) line-clamp-3">{p.description}</p>}<Img src={p.image} alt={p.title} className="w-full max-w-[360px] aspect-[1.91/1] mt-2 rounded-(--radius-sm)" /></article>;
    case "discord":
      return <article className="border-l-4 bg-(--color-fill) rounded-(--radius-sm) p-3 max-w-[520px]" style={{ borderColor: p.themeColor || "#5865F2" }}><p className={host}>{p.siteName || p.host}</p><p className={title}>{p.title || "Untitled"}</p>{p.description && <p className="text-(length:--text-xs) text-(--color-ink-3) line-clamp-4">{p.description}</p>}<Img src={p.image} alt={p.title} className="w-full aspect-[1.91/1] mt-2 rounded-(--radius-sm)" /></article>;
  }
  return null;
}

export default function Checker() {
  const { gate, dialog } = useEmailGate("og-checker");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<Report | null>(null);
  const [tab, setTab] = useState("facebook");

  function run(raw: string) {
    const url = normalise(raw);
    if (!url) return;
    gate(async () => {
      setValue(url);
      setError("");
      setData(null);
      setBusy(true);
      try {
        const report = await getJson<Report>("/api/og-check?url=" + encodeURIComponent(url));
        setData(report);
        setTab("facebook");
        // Deep-linkable, so a result can be pasted to a colleague.
        window.history.replaceState(null, "", "/tools/og-checker?url=" + encodeURIComponent(report.url));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    });
  }

  // A ?url= in the address bar runs on load.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("url");
    if (initial) run(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const note = data && tab === "x"
    ? data.preview.twitter.large
      ? "summary_large_image is set. X hides the title and description on this card and overlays the domain, so the image has to carry the message on its own."
      : `twitter:card is "${data.preview.twitter.card}", so X falls back to this small square card. Set summary_large_image for the wide one.`
    : NOTES[tab];

  return (
    <div>
      <UrlBar value={value} onChange={setValue} onSubmit={run} busy={busy} error={error} label="URL to check" placeholder="https://your-site.com/page"
        tries={[["https://stripe.com", "Stripe"], ["https://github.com", "GitHub"], ["https://www.sokosumi.com", "Sokosumi"], ["https://en.wikipedia.org/wiki/Open_Graph_protocol", "Wikipedia"]]} />
      {busy && <p className="mt-6 text-(length:--text-sm) text-(--color-ink-3)">Fetching the page and probing the image…</p>}
      {data && (
        <section aria-label="Results" className="mt-8">
          <p className="text-(length:--text-sm) text-(--color-ink-3) mb-6 break-all"><strong className="text-(--color-ink) block">{data.preview.title || data.finalUrl}</strong>{data.finalUrl}{data.redirected ? " · redirected" : ""}</p>
          <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
            <div className={cardCls}>
              <Tabs tabs={TABS} active={tab} onChange={setTab} />
              {tab === "html" ? <Source text={data.html}>{data.html || "No meta tags found."}</Source> : <Card tab={tab} p={data.preview} />}
              {tab !== "html" && note && <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.55] mt-4">{note}</p>}
            </div>
            <div className={cardCls}><CheckReport checks={data.checks} heading="Meta tag report" /></div>
          </div>
        </section>
      )}
      {dialog}
    </div>
  );
}
