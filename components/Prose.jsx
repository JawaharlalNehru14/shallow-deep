import { AlertTriangle, Info, Lightbulb } from "lucide-react";

export function H2({ id, children }) {
  return (
    <h2 id={id} className="mt-14 mb-4 scroll-mt-24 text-[22px] font-semibold tracking-tight text-fg first:mt-0">
      {children}
    </h2>
  );
}

export function H3({ children }) {
  return <h3 className="mt-9 mb-3 text-base font-semibold tracking-tight text-fg">{children}</h3>;
}

export function P({ children }) {
  return <p className="my-4 text-[15px] leading-7 text-muted [&_strong]:font-medium [&_strong]:text-fg">{children}</p>;
}

export function C({ children }) {
  return <code className="inline-code">{children}</code>;
}

export function UL({ children }) {
  return (
    <ul className="my-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-muted marker:text-subtle [&_strong]:font-medium [&_strong]:text-fg">
      {children}
    </ul>
  );
}

export function OL({ children }) {
  return (
    <ol className="my-4 list-decimal space-y-2 pl-5 text-[15px] leading-7 text-muted marker:text-subtle [&_strong]:font-medium [&_strong]:text-fg">
      {children}
    </ol>
  );
}

const CALLOUTS = {
  note: { icon: Info, label: "Note", cls: "border-accent/40 bg-accent/[0.06]", iconCls: "text-accent" },
  tip: { icon: Lightbulb, label: "In practice", cls: "border-good/40 bg-good/[0.06]", iconCls: "text-good" },
  warn: { icon: AlertTriangle, label: "Watch out", cls: "border-warn/50 bg-warn/[0.07]", iconCls: "text-warn" },
};

export function Callout({ kind = "note", title, children }) {
  const c = CALLOUTS[kind];
  const Icon = c.icon;
  return (
    <aside className={`my-6 flex gap-3 rounded-lg border px-4 py-3.5 ${c.cls}`}>
      <Icon size={16} className={`mt-1 shrink-0 ${c.iconCls}`} aria-hidden="true" />
      <div className="min-w-0 text-[14px] leading-6 text-muted [&_strong]:font-medium [&_strong]:text-fg">
        <div className="mb-0.5 text-[13px] font-medium text-fg">{title || c.label}</div>
        {children}
      </div>
    </aside>
  );
}

export function DataTable({ head, rows }) {
  return (
    <div className="my-6 overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[34rem] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-border bg-surface">
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-subtle">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-border last:border-0 align-top">
              {row.map((cell, i) => (
                <td key={i} className={`px-4 py-3 leading-6 ${i === 0 ? "font-medium text-fg" : "text-muted"}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
