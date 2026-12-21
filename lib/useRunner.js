"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { runInSandbox } from "@/lib/sandbox";

const MAX_ENTRIES = 500;

function formatError(m) {
  return `${m.name}: ${m.message}${m.line ? `  (line ${m.line})` : ""}`;
}

/**
 * React hook around the sandbox. Owns the console entries and the run status.
 *
 * run(code) resolves with { lines, hadError } once the run has finished, where
 * `lines` is the raw console text so callers (like code challenges) can check it.
 */
export function useRunner() {
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState({ state: "idle" });
  const cancelRef = useRef(null);
  const nextId = useRef(0);

  useEffect(() => () => cancelRef.current?.(), []);

  const push = useCallback((level, text) => {
    setEntries((prev) => {
      if (prev.length > MAX_ENTRIES) return prev;
      if (prev.length === MAX_ENTRIES) {
        return [...prev, { id: nextId.current++, level: "warn", text: `Output truncated after ${MAX_ENTRIES} lines.` }];
      }
      return [...prev, { id: nextId.current++, level, text }];
    });
  }, []);

  const run = useCallback(
    (code) => {
      cancelRef.current?.();
      const lines = [];
      let hadError = false;
      setEntries([]);
      setStatus({ state: "running" });

      return new Promise((resolve) => {
        cancelRef.current = runInSandbox(code, {
          onMessage: (m) => {
            switch (m.type) {
              case "log":
                lines.push(m.text);
                push(m.level, m.text);
                break;
              case "clear":
                lines.length = 0;
                setEntries([]);
                break;
              case "error":
                hadError = true;
                push("error", formatError(m));
                break;
              case "timeout":
                hadError = true;
                push(
                  "error",
                  m.settled
                    ? `Stopped after ${m.ms / 1000}s: a timer or interval was still running.`
                    : `Stopped after ${m.ms / 1000}s: the code never finished. Is there an infinite loop?`
                );
                break;
              case "finished":
                setStatus({ state: hadError ? "error" : "done", ms: m.ms });
                resolve({ lines, hadError });
                break;
              default:
                break;
            }
          },
        });
      });
    },
    [push]
  );

  const clear = useCallback(() => {
    setEntries([]);
    setStatus((s) => (s.state === "running" ? s : { state: "idle" }));
  }, []);

  return { entries, status, run, clear, running: status.state === "running" };
}
