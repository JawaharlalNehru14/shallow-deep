"use client";

import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";

/**
 * Single multiple-choice question. `answer` is the index of the correct option.
 * The explanation is only revealed after the learner picks something.
 */
export default function KnowledgeCheck({ question, code, options, answer, explanation }) {
  const [picked, setPicked] = useState(null);
  const groupId = useId();
  const answered = picked !== null;
  const correct = picked === answer;

  return (
    <section className="my-8 rounded-lg border border-border bg-surface p-5" aria-labelledby={`${groupId}-q`}>
      <div className="eyebrow mb-2">Knowledge check</div>
      <p id={`${groupId}-q`} className="text-[15px] font-medium leading-6 text-fg">
        {question}
      </p>
      {code && <CodeBlock code={code} className="!my-3" title="snippet.js" />}

      <div role="radiogroup" aria-labelledby={`${groupId}-q`} className="mt-3 space-y-2">
        {options.map((opt, i) => {
          const isPicked = picked === i;
          const showRight = answered && i === answer;
          const showWrong = answered && isPicked && !correct;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`flex w-full items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-[14px] leading-6 transition-colors disabled:cursor-default ${
                showRight
                  ? "border-good/60 bg-good/10 text-fg"
                  : showWrong
                  ? "border-bad/60 bg-bad/10 text-fg"
                  : answered
                  ? "border-border text-subtle"
                  : "border-border text-muted hover:border-subtle/60 hover:bg-raised hover:text-fg"
              }`}
            >
              <span
                className={`mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border text-[10px] ${
                  showRight ? "border-good bg-good text-bg" : showWrong ? "border-bad bg-bad text-bg" : "border-border"
                }`}
                aria-hidden="true"
              >
                {showRight ? <Check size={11} strokeWidth={3} /> : showWrong ? <X size={11} strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="fade-in mt-4 text-[14px] leading-6 text-muted" role="status">
          <span className={`font-medium ${correct ? "text-good" : "text-bad"}`}>
            {correct ? "Correct. " : "Not quite. "}
          </span>
          {explanation}
          {!correct && (
            <button type="button" onClick={() => setPicked(null)} className="ml-2 text-accent underline-offset-2 hover:underline">
              Try again
            </button>
          )}
        </div>
      )}
    </section>
  );
}
