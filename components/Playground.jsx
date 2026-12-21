"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import CodeEditor from "@/components/CodeEditor";
import ConsolePanel from "@/components/ConsolePanel";
import { useRunner } from "@/lib/useRunner";

/**
 * Full playground: example picker on the left, editor + console on the right.
 * Edits are remembered per example until the user presses Reset.
 */
export default function Playground({ examples, initialId }) {
  const [activeId, setActiveId] = useState(initialId || examples[0].id);
  const [edits, setEdits] = useState({});
  const { entries, status, run, clear, running } = useRunner();

  const active = examples.find((e) => e.id === activeId) || examples[0];
  const code = edits[active.id] ?? active.code;
  const dirty = code !== active.code;

  const groups = [];
  examples.forEach((ex) => {
    let g = groups.find((x) => x.name === ex.group);
    if (!g) groups.push((g = { name: ex.group, items: [] }));
    g.items.push(ex);
  });

  function select(id) {
    setActiveId(id);
    clear();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Example picker */}
      <nav aria-label="Examples" className="lg:max-h-[44rem] lg:overflow-y-auto lg:pr-1">
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {examples.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => select(ex.id)}
              aria-pressed={ex.id === active.id}
              className={`shrink-0 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                ex.id === active.id
                  ? "border-fg/40 bg-raised text-fg"
                  : "border-border text-muted hover:text-fg"
              }`}
            >
              {ex.title}
            </button>
          ))}
        </div>
        <div className="hidden space-y-5 lg:block">
          {groups.map((g) => (
            <div key={g.name}>
              <div className="eyebrow mb-1.5 px-2">{g.name}</div>
              <ul className="space-y-0.5">
                {g.items.map((ex) => (
                  <li key={ex.id}>
                    <button
                      type="button"
                      onClick={() => select(ex.id)}
                      aria-pressed={ex.id === active.id}
                      className={`w-full rounded-md px-2 py-1.5 text-left text-[13px] leading-snug transition-colors ${
                        ex.id === active.id
                          ? "bg-raised font-medium text-fg"
                          : "text-muted hover:bg-raised/60 hover:text-fg"
                      }`}
                    >
                      {ex.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Editor + console */}
      <section aria-label="Code playground" className="min-w-0">
        <div className="mb-3">
          <h2 className="text-base font-semibold tracking-tight">{active.title}</h2>
          <p className="mt-1 text-sm text-muted">{active.description.replace(/`/g, "")}</p>
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <div className="flex h-10 items-center justify-between border-b border-border bg-surface px-3">
            <span className="font-mono text-xs text-subtle">
              playground.js{dirty ? " •" : ""}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEdits((p) => {
                    const { [active.id]: _removed, ...rest } = p;
                    return rest;
                  });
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
          </div>

          <CodeEditor
            value={code}
            onChange={(v) => setEdits((p) => ({ ...p, [active.id]: v }))}
            onRun={() => !running && run(code)}
            minLines={12}
            label={`Code editor: ${active.title}`}
          />
          <ConsolePanel entries={entries} status={status} onClear={clear} />
        </div>

        <p className="mt-2.5 text-xs text-subtle">
          Runs in an isolated sandbox with no network access. <kbd className="font-mono">⌘/Ctrl + Enter</kbd> runs ·
          Tab indents · Esc then Tab leaves the editor.
        </p>
      </section>
    </div>
  );
}
