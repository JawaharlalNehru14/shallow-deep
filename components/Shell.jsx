"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Check,
  FlaskConical,
  MessagesSquare,
  Menu,
  TerminalSquare,
  X,
} from "lucide-react";
import { chapters } from "@/lib/chapters";
import { useProgress } from "@/lib/progress";
import ThemeToggle from "@/components/ThemeToggle";

function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 group"
      aria-label="shallow/deepCopy home"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="12"
          height="12"
          rx="2.5"
          stroke="rgb(var(--fg))"
          strokeWidth="1.6"
        />
        <rect
          x="9"
          y="9"
          width="12"
          height="12"
          rx="2.5"
          fill="rgb(var(--bg))"
          stroke="rgb(var(--accent))"
          strokeWidth="1.6"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">
        shallow/deepCopy
      </span>
    </Link>
  );
}

function NavLink({ href, active, children, trailing }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 h-8 px-2.5 rounded-md text-[13px] transition-colors ${
        active
          ? "bg-raised text-fg font-medium"
          : "text-muted hover:text-fg hover:bg-raised/60"
      }`}
    >
      {children}
      {trailing}
    </Link>
  );
}

function SidebarContent({ pathname }) {
  const { isDone, completed, total, percent, ready } = useProgress();

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 h-14 flex items-center border-b border-border shrink-0">
        <Logo />
      </div>

      <nav
        className="flex-1 overflow-y-auto px-3 py-5 space-y-6"
        aria-label="Primary"
      >
        <div>
          <div className="flex items-center justify-between px-2.5 mb-2">
            <span className="eyebrow">Learn</span>
            <span className="text-[11px] tabular-nums text-subtle">
              {ready ? completed.length : 0}/{total}
            </span>
          </div>
          <div
            className="px-2.5 mb-3"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ready ? percent : 0}
            aria-label="Course progress"
          >
            <div className="h-[3px] rounded-full bg-raised overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-500"
                style={{ width: `${ready ? percent : 0}%` }}
              />
            </div>
          </div>
          <ul className="space-y-0.5">
            {chapters.map((c) => {
              const href = `/chapters/${c.slug}`;
              const done = ready && isDone(c.slug);
              return (
                <li key={c.slug}>
                  <NavLink href={href} active={pathname === href}>
                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] tabular-nums border ${
                        done
                          ? "bg-good/15 border-good/40 text-good"
                          : "border-border text-subtle"
                      }`}
                    >
                      {done ? <Check size={11} strokeWidth={3} /> : c.number}
                    </span>
                    <span className="truncate">{c.short}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="px-2.5 mb-2">
            <span className="eyebrow">Practice</span>
          </div>
          <ul className="space-y-0.5">
            <li>
              <NavLink href="/project" active={pathname === "/project"}>
                <FlaskConical size={15} className="shrink-0" />
                <span>Employee Profile Editor</span>
              </NavLink>
            </li>
            <li>
              <NavLink href="/playground" active={pathname === "/playground"}>
                <TerminalSquare size={15} className="shrink-0" />
                <span>Code playground</span>
              </NavLink>
            </li>
          </ul>
        </div>

        <div>
          <div className="px-2.5 mb-2">
            <span className="eyebrow">Prepare</span>
          </div>
          <ul className="space-y-0.5">
            <li>
              <NavLink href="/interview" active={pathname === "/interview"}>
                <MessagesSquare size={15} className="shrink-0" />
                <span>Interview questions</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>

      <div className="px-4 py-3 border-t border-border text-[11px] text-subtle shrink-0">
        Built for Jawaharlal Nehru
      </div>
    </div>
  );
}

export default function Shell({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { ready, percent } = useProgress();

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the drawer is open and allow Escape to close it.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 border-r border-border bg-surface z-30">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-border fade-in">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-ghost !px-2 absolute right-2 top-3"
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
            <SidebarContent pathname={pathname} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 h-14 border-b border-border bg-bg/85 backdrop-blur flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn-ghost !px-2"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <Logo />
          </div>
          <div className="hidden lg:flex items-center gap-2 text-[13px] text-subtle">
            <BookOpen size={14} />
            <span>JavaScript copying, for React developers</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs tabular-nums text-subtle">
              {ready ? percent : 0}% complete
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main id="content">{children}</main>
      </div>
    </div>
  );
}
