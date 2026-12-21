"use client";

import { Check } from "lucide-react";
import { useProgress } from "@/lib/progress";

export default function CompleteButton({ slug }) {
  const { isDone, toggle, ready } = useProgress();
  const done = ready && isDone(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={done}
      className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-[13px] font-medium transition-colors ${
        done
          ? "border-good/50 bg-good/10 text-good hover:bg-good/15"
          : "border-border bg-surface text-fg hover:bg-raised"
      }`}
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
          done ? "border-good bg-good text-bg" : "border-subtle"
        }`}
        aria-hidden="true"
      >
        {done && <Check size={10} strokeWidth={3.5} />}
      </span>
      {done ? "Completed" : "Mark chapter as completed"}
    </button>
  );
}
