"use client";

import Link from "next/link";
import { chapters } from "@/lib/chapters";
import { useProgress } from "@/lib/progress";

export default function ProgressSummary() {
  const { completed, total, ready, reset } = useProgress();
  if (!ready || completed.length === 0) return null;

  const nextUp = chapters.find((c) => !completed.includes(c.slug));

  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-5 text-[13px] text-muted">
      <span>
        <span className="font-medium text-fg">{completed.length}</span> of {total} chapters completed
      </span>
      {nextUp ? (
        <Link href={`/chapters/${nextUp.slug}`} className="text-accent underline-offset-2 hover:underline">
          Continue with Chapter {nextUp.number}
        </Link>
      ) : (
        <span className="text-good">Course complete. Try the interview questions.</span>
      )}
      <button type="button" onClick={reset} className="text-subtle underline-offset-2 hover:text-fg hover:underline">
        Reset progress
      </button>
    </div>
  );
}
