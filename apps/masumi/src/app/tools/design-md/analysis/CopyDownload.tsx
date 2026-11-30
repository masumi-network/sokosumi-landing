"use client";
import { useState } from "react";

export function CopyDownload({ text, filename }: { text: string; filename: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard refused; the text is on the page */
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="flex gap-2">
      <button type="button" onClick={copy} className="inline-flex items-center text-[13px] font-medium border border-black/15 text-black px-4 py-2 rounded-full hover:border-black/40">
        {copied ? "Copied" : "Copy"}
      </button>
      <button type="button" onClick={download} className="inline-flex items-center text-[13px] font-medium bg-black text-white px-4 py-2 rounded-full">
        Download
      </button>
    </div>
  );
}
