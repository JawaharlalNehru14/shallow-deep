"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import CodeEditor from "@/components/CodeEditor";
import ConsolePanel from "@/components/ConsolePanel";
import { useRunner } from "@/lib/useRunner";

/**
 * Compact, editable, runnable code sample for use inside chapters.
 * The output shown is always produced by actually running the code.
 */
export default function Try({ code: initial, title = "example.js", minLines, hint }) {
  const [code, setCode] = useState(initial.replace(/\n$/, "") + "\n");
  const { entries, status, run, clear, running } = useRunner();
  const dirty = code !== initial.replace(/\n$/, "") + "\n";
  const lines = initial.split("\n").length;

  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-border">
      <figcaption className="flex h-10 items-center justify-between border-b border-border bg-surface px-3">
        <span className="font-mono text-xs text-subtle">
          {title}
          {dirty ? " •" : ""}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setCode(initial.replace(/\n$/, "") + "\n");
              clear();
            }}
            disabled={!dirty}
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button type="button" className="btn-primary" onClick={() => run(code)} disabled={running}>
            <Play size={13} fill="currentColor" />
            Run
          </button>
        </div>
      </figcaption>
      <CodeEditor
        value={code}
        onChange={setCode}
        onRun={() => !running && run(code)}
        minLines={minLines ?? Math.min(lines, 14)}
        maxHeight="26rem"
        label={`Editable example: ${title}`}
      />
      <ConsolePanel entries={entries} status={status} onClear={clear} maxHeight="14rem" minHeight="4.5rem" />
      {hint && <p className="border-t border-border bg-surface px-3 py-2 text-xs text-muted">{hint}</p>}
    </figure>
  );
}
