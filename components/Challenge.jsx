"use client";

import { useState } from "react";
import { CheckCircle2, Eye, Play, RotateCcw, XCircle } from "lucide-react";
import CodeEditor from "@/components/CodeEditor";
import ConsolePanel from "@/components/ConsolePanel";
import CodeBlock from "@/components/CodeBlock";
import { useRunner } from "@/lib/useRunner";

const normalise = (lines) => lines.map((l) => l.trimEnd()).join("\n").trim();

/**
 * Code challenge. The learner edits the starter code and runs it; their real
 * console output is compared with `expected`. The expected output and the
 * reference solution stay hidden until the learner has run their code once.
 */
export default function Challenge({ title, prompt, starter, expected, solution }) {
  const [code, setCode] = useState(starter);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState(null); // "pass" | "fail" | "error"
  const [showExpected, setShowExpected] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const { entries, status, run, clear, running } = useRunner();

  async function handleRun() {
    const { lines, hadError } = await run(code);
    setAttempts((n) => n + 1);
    if (hadError) setResult("error");
    else setResult(normalise(lines) === normalise(expected) ? "pass" : "fail");
  }

  function reset() {
    setCode(starter);
    setResult(null);
    clear();
  }

  const attempted = attempts > 0;

  return (
    <section className="my-8 overflow-hidden rounded-lg border border-border" aria-label={`Challenge: ${title}`}>
      <div className="border-b border-border bg-surface px-5 py-4">
        <div className="eyebrow mb-1.5">Code challenge</div>
        <h3 className="text-[15px] font-semibold text-fg">{title}</h3>
        <div className="mt-1.5 text-[14px] leading-6 text-muted">{prompt}</div>
      </div>

      <div className="flex h-10 items-center justify-between border-b border-border bg-surface px-3">
        <span className="font-mono text-xs text-subtle">challenge.js</span>
        <div className="flex items-center gap-1.5">
          <button type="button" className="btn-ghost" onClick={reset} disabled={code === starter && !attempted}>
            <RotateCcw size={14} />
            Reset
          </button>
          <button type="button" className="btn-primary" onClick={handleRun} disabled={running}>
            <Play size={13} fill="currentColor" />
            Run
          </button>
        </div>
      </div>
      <CodeEditor
        value={code}
        onChange={setCode}
        onRun={() => !running && handleRun()}
        minLines={Math.min(starter.split("\n").length, 14)}
        maxHeight="26rem"
        label={`Challenge editor: ${title}`}
      />
      <ConsolePanel entries={entries} status={status} onClear={clear} maxHeight="12rem" minHeight="4.5rem" />

      <div className="space-y-3 border-t border-border bg-surface px-5 py-4" aria-live="polite">
        {result === "pass" && (
          <p className="flex items-center gap-2 text-sm font-medium text-good">
            <CheckCircle2 size={16} /> Your output matches. Nice work.
          </p>
        )}
        {result === "fail" && (
          <p className="flex items-center gap-2 text-sm font-medium text-warn">
            <XCircle size={16} /> The output doesn't match yet. Compare it with the expected output and try again.
          </p>
        )}
        {result === "error" && (
          <p className="flex items-center gap-2 text-sm font-medium text-bad">
            <XCircle size={16} /> Your code threw an error. Check the console above.
          </p>
        )}

        {!attempted ? (
          <p className="text-[13px] text-subtle">Run your code once to unlock the expected output.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={() => setShowExpected((v) => !v)} aria-expanded={showExpected}>
              <Eye size={14} />
              {showExpected ? "Hide expected output" : "Show expected output"}
            </button>
            {solution && (
              <button type="button" className="btn" onClick={() => setShowSolution((v) => !v)} aria-expanded={showSolution}>
                <Eye size={14} />
                {showSolution ? "Hide solution" : "Show solution"}
              </button>
            )}
          </div>
        )}

        {attempted && showExpected && (
          <pre className="fade-in overflow-x-auto rounded-md border border-border bg-code px-4 py-3 font-mono text-[13px] leading-[20px] text-fg">
            {expected.join("\n")}
          </pre>
        )}
        {attempted && showSolution && solution && <CodeBlock code={solution} title="solution.js" className="fade-in !my-0" />}
      </div>
    </section>
  );
}
