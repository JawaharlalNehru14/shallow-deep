"use client";

import { useEffect, useRef } from "react";
import { Eraser } from "lucide-react";

const LEVEL_STYLES = {
  log: "text-fg border-transparent",
  info: "text-[rgb(var(--tok-builtin))] border-transparent",
  warn: "text-warn bg-warn/[0.06] border-warn/60",
  error: "text-bad bg-bad/[0.07] border-bad/70",
};

function StatusLabel({ status }) {
  switch (status.state) {
    case "running":
      return <span className="text-accent animate-pulse-soft">Running…</span>;
    case "done":
      return <span className="text-good">Finished in {status.ms}ms</span>;
    case "error":
      return <span className="text-bad">Finished with errors ({status.ms}ms)</span>;
    default:
      return <span className="text-subtle">Idle</span>;
  }
}

export default function ConsolePanel({ entries, status, onClear, maxHeight = "20rem", minHeight = "8rem" }) {
  const bodyRef = useRef(null);

  // Keep the newest line in view while output streams in.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length]);

  return (
    <div className="flex flex-col bg-code">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-t border-border px-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted">Console</span>
          <span className="text-xs tabular-nums">
            <StatusLabel status={status} />
          </span>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={entries.length === 0 && status.state === "idle"}
          className="btn-ghost !h-6 !px-1.5 !text-xs"
        >
          <Eraser size={13} />
          Clear
        </button>
      </div>
      <div
        ref={bodyRef}
        role="log"
        aria-live="polite"
        aria-label="Console output"
        className="overflow-auto py-2 font-mono text-[13px] leading-[20px]"
        style={{ maxHeight, minHeight }}
      >
        {entries.length === 0 ? (
          <p className="px-4 py-1 text-subtle">
            {status.state === "running" ? "Waiting for output…" : "Run the code to see console output here."}
          </p>
        ) : (
          entries.map((e) => (
            <div
              key={e.id}
              className={`whitespace-pre-wrap break-words border-l-2 px-4 py-0.5 ${LEVEL_STYLES[e.level] || LEVEL_STYLES.log}`}
            >
              {e.text === "" ? " " : e.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
