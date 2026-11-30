// Sample outputs rendered the way the old task page did: images inline, HTML
// in a sandboxed iframe, PDFs natively, Office files through Microsoft's
// viewer (the browser would download them), text as a small document.
import { outputLabel } from "@/app/tasks/catalogue";
import { getRequestLocale } from "@/lib/request-locale";

type Output = { url?: string | null; text?: string | null; type?: string | null };

const OFFICE_EXT: Record<string, string> = { doc: "docx", slides: "pptx", sheet: "xlsx" };
const isOffice = (url: string) => /\.(pptx?|docx?|xlsx?)(\?|#|$)/i.test(url);
function officeViewer(url: string, type: string) {
  const src = isOffice(url) ? url : `${url}${url.includes("?") ? "&" : "?"}filename=file.${OFFICE_EXT[type] || "docx"}`;
  return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(src)}`;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Headings, bold, italics, lists and paragraphs; the subset the sample texts use. */
function markdownLite(src: string): string {
  const inline = (t: string) => esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  let html = "", list: "ul" | "ol" | null = null;
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const raw of src.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    let m: RegExpExecArray | null;
    if (!line.trim()) { close(); continue; }
    if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) { close(); html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
    else if ((m = /^[-*]\s+(.*)$/.exec(line))) { if (list !== "ul") { close(); html += "<ul>"; list = "ul"; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = /^\d+[.)]\s+(.*)$/.exec(line))) { if (list !== "ol") { close(); html += "<ol>"; list = "ol"; } html += `<li>${inline(m[1])}</li>`; }
    else { close(); html += `<p>${inline(line)}</p>`; }
  }
  close();
  return html;
}

const frame = "w-full h-[70vh] min-h-[420px] bg-(--color-fill) shadow-(--shadow-panel) rounded-(--radius-xl)";

export function SampleOutputs({ outputs, title }: { outputs: Output[]; title: string }) {
  const locale = getRequestLocale();
  const open = locale === "de" ? "Beispiel-Ergebnis öffnen" : "Open sample output";
  return (
    <div className="flex flex-col gap-8">
      {outputs.map((x, i) => {
        const type = x.type || "text";
        let body: React.ReactNode;
        if (x.url && type === "image") body = <a href={x.url} target="_blank" rel="noreferrer" className="block shadow-(--shadow-panel) bg-(--color-fill) overflow-hidden rounded-(--radius-xl)"><img src={x.url} alt={`${title} ${i + 1}`} className="w-full h-auto" loading="lazy" /></a>;
        else if (type === "html" && (x.text || x.url)) body = <iframe title={title} sandbox="allow-scripts" loading="lazy" className={frame} {...(x.text ? { srcDoc: x.text } : { src: x.url! })} />;
        else if (x.url) body = <iframe title={title} loading="lazy" className={frame} src={type in OFFICE_EXT || isOffice(x.url) ? officeViewer(x.url, type) : `${x.url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} />;
        else if (x.text) body = <article className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6 md:p-8 text-(length:--text-sm) text-(--color-ink-3) leading-[1.7] max-h-[70vh] overflow-auto [&_h1]:mb-4 [&_h2]:mb-3 [&_h2]:mt-8 [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_li]:mb-1 [&_strong]:text-(--color-ink)" dangerouslySetInnerHTML={{ __html: markdownLite(x.text) }} />;
        else return null;
        return (
          <div key={i}>
            {outputs.length > 1 && <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">{outputLabel(type, locale)}</p>}
            {body}
            {x.url && type !== "image" && <a href={x.url} target="_blank" rel="noreferrer" className="btn btn--quiet btn--sm mt-4">{open} →</a>}
          </div>
        );
      })}
    </div>
  );
}
