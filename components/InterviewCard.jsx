"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * One interview question. The answer is hidden until revealed so the page
 * works as self-testing practice: answer out loud first, then check.
 */
export default function InterviewCard({ number, question, answer, children }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-raised/60"
        >
          <span className="mt-0.5 font-mono text-xs tabular-nums text-subtle">{String(number).padStart(2, "0")}</span>
          <span className="flex-1 text-[15px] font-medium leading-6 text-fg">{question}</span>
          <ChevronDown size={16} className={`mt-1 shrink-0 text-subtle transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h2>
      {open && (
        <div id={panelId} className="fade-in border-t border-border bg-bg px-5 pb-5 pt-4">
          <div className="eyebrow mb-1.5 !text-accent">Short answer</div>
          <p className="text-[15px] leading-7 text-fg">{answer}</p>
          <div className="mt-2">{children}</div>
        </div>
      )}
    </section>
  );
}
