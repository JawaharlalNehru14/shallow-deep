import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getNeighbours } from "@/lib/chapters";
import CompleteButton from "@/components/CompleteButton";

export default function ChapterFrame({ chapter, children }) {
  const { prev, next } = getNeighbours(chapter.slug);

  return (
    <article className="mx-auto w-full max-w-[46rem] px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <header className="mb-10 border-b border-border pb-8">
        <div className="mb-3 flex items-center gap-3 text-xs text-subtle">
          <span className="eyebrow !text-accent">Chapter {chapter.number}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={12} /> {chapter.minutes} min
          </span>
        </div>
        <h1 className="text-[30px] font-semibold leading-tight tracking-tight sm:text-[34px]">{chapter.title}</h1>
        <p className="mt-3 text-base leading-7 text-muted">{chapter.summary.replace(/`/g, "")}</p>
      </header>

      <div>{children}</div>

      <footer className="mt-16 border-t border-border pt-8">
        <CompleteButton slug={chapter.slug} />
        <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Chapter navigation">
          {prev ? (
            <Link
              href={`/chapters/${prev.slug}`}
              className="group rounded-lg border border-border p-4 transition-colors hover:border-subtle/60 hover:bg-surface"
            >
              <span className="flex items-center gap-1.5 text-xs text-subtle">
                <ArrowLeft size={12} /> Previous
              </span>
              <span className="mt-1 block text-sm font-medium">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/chapters/${next.slug}`}
              className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-subtle/60 hover:bg-surface"
            >
              <span className="flex items-center justify-end gap-1.5 text-xs text-subtle">
                Next <ArrowRight size={12} />
              </span>
              <span className="mt-1 block text-sm font-medium">{next.title}</span>
            </Link>
          ) : (
            <Link
              href="/project"
              className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-subtle/60 hover:bg-surface"
            >
              <span className="flex items-center justify-end gap-1.5 text-xs text-subtle">
                Next up <ArrowRight size={12} />
              </span>
              <span className="mt-1 block text-sm font-medium">Employee Profile Editor</span>
            </Link>
          )}
        </nav>
      </footer>
    </article>
  );
}
