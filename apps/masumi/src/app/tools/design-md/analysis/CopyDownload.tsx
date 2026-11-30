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
      <button type="button" onClick={copy} className="btn btn--quiet inline-flex items-center">
        {copied ? "Copied" : "Copy"}
      </button>
      <button type="button" onClick={download} className="btn btn--dark inline-flex items-center">
        Download
      </button>
    </div>
  );
}
