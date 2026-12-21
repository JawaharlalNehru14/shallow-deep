import Link from "next/link";
import { ArrowRight, FlaskConical, MessagesSquare, TerminalSquare } from "lucide-react";
import { chapters } from "@/lib/chapters";
import CodeBlock from "@/components/CodeBlock";
import ProgressSummary from "@/components/ProgressSummary";

const bugCode = `const original = { name: "Asha", address: { city: "Pune" } };
const copy = { ...original };

copy.address.city = "Austin";

console.log(original.address.city); // "Austin" (surprise)`;

const tiles = [
  {
    href: "/playground",
    icon: TerminalSquare,
    title: "Code playground",
    text: "Edit and run JavaScript in an isolated sandbox with a real console.",
  },
  {
    href: "/project",
    icon: FlaskConical,
    title: "Employee Profile Editor",
    text: "A working app that shows the shallow copy bug, structuredClone and immutable updates.",
  },
  {
    href: "/interview",
    icon: MessagesSquare,
    title: "Interview questions",
    text: "Eight questions with short answers and runnable examples.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[64rem] px-4 pb-24 pt-12 sm:px-6 sm:pt-20">
      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div>
          <div className="eyebrow mb-4 !text-accent">Interactive course · JavaScript for React developers</div>
          <h1 className="text-[38px] font-semibold leading-[1.1] tracking-tight sm:text-[48px]">
            Shallow copy vs deep copy, finally clear.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-8 text-muted">
            Learn how JavaScript references work, why copies leak, and how React state updates avoid the problem.
            Every example runs in your browser, and you can change any of it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/chapters/references" className="btn-primary !h-10 !px-4 !text-sm">
              Start Chapter 1 <ArrowRight size={15} />
            </Link>
            <Link href="/playground" className="btn !h-10 !px-4 !text-sm">
              Open the playground
            </Link>
          </div>
          <ProgressSummary />
        </div>
        <div>
          <p className="mb-2 text-xs text-subtle">The bug this course is about:</p>
          <CodeBlock code={bugCode} title="the-bug.js" marks={{ 4: "bad", 6: "bad" }} className="!my-0" />
        </div>
      </section>

      <section className="mt-20" aria-labelledby="chapters-heading">
        <h2 id="chapters-heading" className="eyebrow mb-4">Chapters</h2>
        <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link href={`/chapters/${c.slug}`} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface">
                <span className="w-6 font-mono text-sm tabular-nums text-subtle">{String(c.number).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-fg">{c.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-muted">{c.summary.replace(/`/g, "")}</span>
                </span>
                <span className="hidden text-xs text-subtle sm:block">{c.minutes} min</span>
                <ArrowRight size={15} className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14" aria-labelledby="practice-heading">
        <h2 id="practice-heading" className="eyebrow mb-4">Practice</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {tiles.map(({ href, icon: Icon, title, text }) => (
            <Link key={href} href={href} className="group rounded-lg border border-border bg-surface p-5 transition-colors hover:border-subtle/60 hover:bg-raised/60">
              <Icon size={18} className="text-accent" aria-hidden="true" />
              <h3 className="mt-4 text-[15px] font-medium text-fg">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-6 text-muted">{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
