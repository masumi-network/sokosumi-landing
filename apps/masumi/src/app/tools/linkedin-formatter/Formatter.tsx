"use client";
// LinkedIn text formatter, ported from assets/linkedin-formatter.js. Bold and
// italic are Unicode Mathematical Alphanumeric characters applied to the
// textarea selection; the preview mirrors the feed's ~210-character fold.
import { useRef, useState } from "react";
import { useEmailGate } from "../EmailGate";
import { cardCls, inputCls } from "../ui";

const POST_LIMIT = 3000;
const FOLD_DESKTOP = 210;

// [A-Z base, a-z base, 0-9 base]; null where the block has no digits.
const STYLES: Record<string, [number, number, number | null]> = {
  bold: [0x1d5d4, 0x1d5ee, 0x1d7ec],
  italic: [0x1d608, 0x1d622, null],
  boldItalic: [0x1d63c, 0x1d656, null],
};

function apply(style: string, text: string) {
  const map = STYLES[style];
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 65 && c <= 90) out += String.fromCodePoint(map[0] + (c - 65));
    else if (c >= 97 && c <= 122) out += String.fromCodePoint(map[1] + (c - 97));
    else if (c >= 48 && c <= 57 && map[2]) out += String.fromCodePoint(map[2] + (c - 48));
    else out += text[i];
  }
  return out;
}

function plain(text: string) {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    let mapped = ch;
    for (const m of Object.values(STYLES)) {
      if (cp >= m[0] && cp < m[0] + 26) mapped = String.fromCharCode(65 + (cp - m[0]));
      else if (cp >= m[1] && cp < m[1] + 26) mapped = String.fromCharCode(97 + (cp - m[1]));
      else if (m[2] && cp >= m[2] && cp < m[2] + 10) mapped = String.fromCharCode(48 + (cp - m[2]));
      else continue;
      break;
    }
    out += mapped;
  }
  return out;
}

const bulletLines = (text: string) =>
  text.split("\n").map((line) => {
    const trimmed = line.replace(/^[•\-*]\s*/, "");
    return trimmed.trim() ? "• " + trimmed : line;
  }).join("\n");

export default function Formatter() {
  const { gate, dialog } = useEmailGate("linkedin-formatter");
  const input = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  function replaceSelection(transform: (t: string) => string) {
    const el = input.current!;
    const start = el.selectionStart, end = el.selectionEnd;
    if (start === end) {
      setText(transform(el.value));
    } else {
      const replaced = transform(el.value.slice(start, end));
      setText(el.value.slice(0, start) + replaced + el.value.slice(end));
      requestAnimationFrame(() => el.setSelectionRange(start, start + replaced.length));
    }
    el.focus();
  }

  function copy() {
    if (!text.trim()) return input.current?.focus();
    gate(() => {
      navigator.clipboard?.writeText(text).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  }

  const points = Array.from(text);
  const n = points.length;
  const folded = !expanded && n > FOLD_DESKTOP;
  const preview = !text ? "Your post shows up here as you type." : folded ? points.slice(0, FOLD_DESKTOP).join("").replace(/\s+$/, "") : text;
  const tool = "btn btn--quiet btn--sm";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
      <div className={cardCls}>
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-2 mb-3">
          <button type="button" className={tool} title="Bold selection" onClick={() => replaceSelection((t) => apply("bold", plain(t)))}><strong>B</strong></button>
          <button type="button" className={tool} title="Italic selection" onClick={() => replaceSelection((t) => apply("italic", plain(t)))}><em>I</em></button>
          <button type="button" className={tool} title="Bold italic selection" onClick={() => replaceSelection((t) => apply("boldItalic", plain(t)))}><strong><em>BI</em></strong></button>
          <button type="button" className={tool} title="Bullet the selected lines" onClick={() => replaceSelection(bulletLines)}>• List</button>
          <button type="button" className={tool} title="Remove formatting from selection" onClick={() => replaceSelection(plain)}>Clear</button>
        </div>
        <label className="sr-only" htmlFor="lifInput">Your post</label>
        <textarea id="lifInput" ref={input} value={text} onChange={(e) => { setText(e.target.value); setExpanded(false); }} spellCheck placeholder="Write or paste your post, select the words to format…" className={`${inputCls} min-h-[260px] resize-y`} />
        <div className="flex flex-wrap justify-between gap-2 mt-3 text-(length:--text-xs) text-(--color-ink-3)">
          <span className={n > POST_LIMIT ? "text-(--color-ink)" : ""}>{n.toLocaleString("en-US")} / 3,000 characters</span>
          <span>Fold after ~210 characters (desktop)</span>
        </div>
        <button type="button" onClick={copy} className="btn btn--dark mt-4">{copied ? "Copied — paste it into LinkedIn" : "Copy formatted text"}</button>
      </div>

      <div aria-label="LinkedIn preview">
        <p className="text-(length:--text-sm) text-(--color-ink-3) mb-3">Feed preview</p>
        <div className={cardCls}>
          <div className="flex items-center gap-3 mb-4">
            <span aria-hidden="true" className="w-10 h-10 rounded-full bg-(--color-fill-2) shrink-0" />
            <span className="flex flex-col text-(length:--text-sm)"><strong className="text-(--color-ink)">Your Name</strong><small className="text-(length:--text-xs) text-(--color-ink-3)">Marketing · 2h</small></span>
          </div>
          <p className="text-(length:--text-sm) text-(--color-ink) leading-[1.55] whitespace-pre-wrap break-words">{preview}</p>
          {folded && <button type="button" onClick={() => setExpanded(true)} className="text-(length:--text-sm) text-(--color-ink-3) hover:opacity-70 mt-1">…see more</button>}
        </div>
        <p className="text-(length:--text-xs) text-(--color-ink-3) leading-[1.55] mt-3">Desktop cuts at about 210 characters, mobile at about 140. What sits above the fold decides the click.</p>
      </div>
      {dialog}
    </div>
  );
}
