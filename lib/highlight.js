// A tiny JavaScript / JSX tokenizer used for syntax highlighting.
// It only needs to be good enough for readable code samples, so it avoids a
// full parser (and a heavyweight dependency).

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "do", "switch",
  "case", "break", "continue", "new", "class", "extends", "import", "export", "from", "default",
  "try", "catch", "finally", "throw", "async", "await", "typeof", "instanceof", "in", "of",
  "delete", "void", "this", "super", "yield", "static", "get", "set",
]);
const LITERALS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const BUILTINS = new Set([
  "console", "Object", "Array", "JSON", "Map", "Set", "WeakMap", "WeakSet", "Date", "Math",
  "Number", "String", "Boolean", "Symbol", "Promise", "Error", "RegExp", "BigInt",
  "structuredClone", "React", "useState", "useEffect", "useRef", "useMemo", "useCallback",
  "useReducer", "window", "document", "setTimeout", "setInterval", "parseInt", "parseFloat",
]);

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^'\\\n]|\\.)*'?|"(?:[^"\\\n]|\\.)*"?|`(?:[^`\\]|\\[\s\S])*`?)|(<\/?[A-Za-z][\w.]*)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b)|([A-Za-z_$][\w$]*)/g;

/**
 * @param {string} code
 * @param {"js"|"jsx"} lang
 * @returns {{c: string|null, v: string}[]}
 */
export function highlight(code, lang = "js") {
  const out = [];
  let last = 0;
  let m;
  const re = new RegExp(TOKEN.source, "g");

  const pushPlain = (to) => {
    if (to > last) out.push({ c: null, v: code.slice(last, to) });
  };

  while ((m = re.exec(code))) {
    const [full, comment, str, tag, num, ident] = m;
    let cls = null;

    if (comment) cls = "comment";
    else if (str) cls = "string";
    else if (tag) {
      // "<" starts JSX only after punctuation, never after a value (a < b).
      const prev = code.slice(0, m.index).trimEnd().slice(-1);
      const looksLikeJsx = lang === "jsx" && (prev === "" || /[(=>,?:&|{;}\n]/.test(prev) || /return$/.test(code.slice(0, m.index).trimEnd()));
      if (!looksLikeJsx) {
        re.lastIndex = m.index + 1;
        continue;
      }
      cls = "tag";
    } else if (num) cls = "number";
    else if (ident) {
      if (KEYWORDS.has(full)) cls = "keyword";
      else if (LITERALS.has(full)) cls = "literal";
      else if (BUILTINS.has(full)) cls = "builtin";
      else if (code[m.index + full.length] === "(") cls = "fn";
    }

    pushPlain(m.index);
    out.push({ c: cls, v: full });
    last = m.index + full.length;
  }
  pushPlain(code.length);
  return out;
}
