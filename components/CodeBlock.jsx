"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { highlight } from "@/lib/highlight";

export function HighlightedCode({ code, lang = "js" }) {
  const tokens = highlight(code, lang);
  return tokens.map((t, i) =>
    t.c ? (
      <span key={i} className={`tok-${t.c}`}>
        {t.v}
      </span>
    ) : (
      <span key={i}>{t.v}</span>
    )
  );
}

/**
 * Read-only code sample with an editor-style header and copy button.
 * `marks` maps 1-based line numbers to "good" | "bad" to tint specific lines.
 */
export default function CodeBlock({ code, lang = "js", title, marks = {}, className = "" }) {
  const [copied, setCopied] = useState(false);
  const text = code.replace(/\n$/, "");
  const lines = text.split("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; fail quietly.
    }
  }

  return (
    <figure className={`my-5 overflow-hidden rounded-lg border border-border bg-code ${className}`}>
      <figcaption className="flex h-9 items-center justify-between border-b border-border px-3">
        <span className="font-mono text-xs text-subtle">{title || (lang === "jsx" ? "component.jsx" : "example.js")}</span>
        <button
          type="button"
          onClick={copy}
          className="btn-ghost !h-6 !px-1.5 !text-xs"
          aria-label="Copy code"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre className="overflow-x-auto py-3 font-mono text-[13px] leading-[22px]" tabIndex={0}>
        <code className="block min-w-full w-max">
          {lines.map((line, i) => {
            const mark = marks[i + 1];
            return (
              <span
                key={i}
                className={`block px-4 ${
                  mark === "bad"
                    ? "bg-bad/10 shadow-[inset_2px_0_0_rgb(var(--bad))]"
                    : mark === "good"
                    ? "bg-good/10 shadow-[inset_2px_0_0_rgb(var(--good))]"
                    : ""
                }`}
              >
                <HighlightedCode code={line || " "} lang={lang} />
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}
