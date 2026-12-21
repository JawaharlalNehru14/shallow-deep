"use client";

import { useMemo, useRef } from "react";
import { HighlightedCode } from "@/components/CodeBlock";

const LINE_HEIGHT = 22;

/**
 * A lightweight code editor: a transparent <textarea> layered over a
 * syntax-highlighted <pre>. Supports Tab indent, auto-indent on Enter and
 * Cmd/Ctrl+Enter to run. Pressing Escape then Tab leaves the editor so
 * keyboard users are never trapped.
 */
export default function CodeEditor({
  value,
  onChange,
  onRun,
  label = "Code editor",
  minLines = 6,
  maxHeight = "28rem",
  readOnly = false,
}) {
  const taRef = useRef(null);
  const escapeRef = useRef(false);
  const lineCount = value.split("\n").length;
  const numbers = useMemo(() => Array.from({ length: lineCount }, (_, i) => i + 1), [lineCount]);

  function insertText(ta, text) {
    ta.focus();
    // execCommand keeps the browser's native undo stack intact.
    let ok = false;
    try {
      ok = document.execCommand("insertText", false, text);
    } catch {
      ok = false;
    }
    if (!ok) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
      onChange(ta.value);
    }
  }

  function handleKeyDown(e) {
    const ta = e.currentTarget;

    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === "Escape") {
      escapeRef.current = true;
      return;
    }
    if (e.key === "Tab") {
      if (escapeRef.current) {
        escapeRef.current = false;
        return; // let focus move on
      }
      e.preventDefault();
      if (readOnly) return;
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", ta.selectionStart - 1) + 1;
        const spaces = /^ {1,2}/.exec(value.slice(lineStart))?.[0].length ?? 0;
        if (spaces) {
          const { selectionStart: s, selectionEnd: en } = ta;
          ta.setSelectionRange(lineStart, lineStart + spaces);
          insertText(ta, "");
          ta.setSelectionRange(Math.max(lineStart, s - spaces), Math.max(lineStart, en - spaces));
        }
      } else {
        insertText(ta, "  ");
      }
      return;
    }
    escapeRef.current = false;

    if (e.key === "Enter" && !e.shiftKey && !e.altKey && !readOnly) {
      const start = ta.selectionStart;
      const before = value.slice(0, start);
      const lineBefore = before.slice(before.lastIndexOf("\n") + 1);
      const indent = /^[ \t]*/.exec(lineBefore)[0];
      const opens = /[{([]\s*$/.test(lineBefore);
      const nextChar = value[ta.selectionEnd] || "";
      let insertion = "\n" + indent + (opens ? "  " : "");
      let back = 0;
      if (opens && /[}\])]/.test(nextChar)) {
        insertion += "\n" + indent;
        back = 1 + indent.length;
      }
      e.preventDefault();
      insertText(ta, insertion);
      if (back) {
        const pos = ta.selectionStart - back;
        ta.setSelectionRange(pos, pos);
      }
    }
  }

  const minHeight = minLines * LINE_HEIGHT + 24;

  return (
    <div
      className="relative flex overflow-auto bg-code font-mono text-[13px]"
      style={{ maxHeight, minHeight }}
    >
      <div
        aria-hidden="true"
        className="sticky left-0 z-10 shrink-0 select-none border-r border-border/60 bg-code py-3 pl-3 pr-2.5 text-right text-[12px] text-subtle/70"
        style={{ lineHeight: `${LINE_HEIGHT}px` }}
      >
        {numbers.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>

      <div className="relative w-max min-w-0 flex-1" style={{ minWidth: "calc(100% - 3rem)" }}>
        <pre
          aria-hidden="true"
          className="pointer-events-none m-0 px-4 py-3"
          style={{ lineHeight: `${LINE_HEIGHT}px`, tabSize: 2, fontFamily: "inherit", fontSize: "inherit" }}
        >
          <HighlightedCode code={value + "\n"} />
        </pre>
        <textarea
          ref={taRef}
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={label}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          className="absolute inset-0 h-full w-full resize-none overflow-hidden whitespace-pre border-0 bg-transparent px-4 py-3 text-transparent caret-[rgb(var(--fg))] outline-none"
          style={{ lineHeight: `${LINE_HEIGHT}px`, tabSize: 2, fontFamily: "inherit", fontSize: "inherit" }}
        />
      </div>
    </div>
  );
}
