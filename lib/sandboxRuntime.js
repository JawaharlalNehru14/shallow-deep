// Source text for the playground sandbox.
//
// Architecture (no eval(), no new Function()):
//
//   React page
//     └─ <iframe sandbox="allow-scripts" srcdoc>   opaque origin, CSP: no network
//          └─ classic Web Worker (from a Blob)      runs user code off the main thread
//               └─ importScripts(blob:)             user code is loaded as a script
//
// - The iframe has no `allow-same-origin`, so it cannot touch the host page's
//   storage, cookies or DOM. (Module workers are not available to opaque-origin
//   frames, which is why this uses a classic worker + importScripts.)
// - The iframe CSP is `default-src 'none'`, so user code cannot make network
//   requests, and `unsafe-eval` is absent, so eval()/new Function() are blocked.
// - User code runs in a Worker, so an infinite loop can be killed with
//   worker.terminate() instead of freezing the page.
// - User code is wrapped in an async function (plain text concatenation, not
//   eval), which gives strict mode and top-level await. The wrapper occupies
//   exactly one line, so error line numbers are corrected by subtracting 1.

// This string runs INSIDE the worker. It must not contain backticks or ${ }.
export const WORKER_SOURCE = String.raw`
(function () {
const post = (m) => self.postMessage(m);
const MAX_DEPTH = 4;
const MAX_ITEMS = 100;
const IDENT = /^[A-Za-z_$][\w$]*$/;

function quote(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
  out = q === "'" ? out.replace(/'/g, "\\'") : out.replace(/"/g, '\\"');
  return q + out + q;
}

function ctorName(v) {
  try {
    const proto = Object.getPrototypeOf(v);
    if (proto === null) return null;
    const c = Object.getOwnPropertyDescriptor(proto, 'constructor');
    return c && typeof c.value === 'function' ? c.value.name || '' : '';
  } catch (e) {
    return '';
  }
}

function wrap(open, items, close, prefix) {
  const pre = prefix ? prefix + ' ' : '';
  if (items.length === 0) return pre + open + close;
  const inline = pre + open + ' ' + items.join(', ') + ' ' + close;
  if (inline.length <= 72 && !items.some((i) => i.includes('\n'))) return inline;
  return pre + open + '\n' + items.map((i) => '  ' + i.replace(/\n/g, '\n  ')).join(',\n') + '\n' + close;
}

function keyName(k) {
  if (typeof k === 'symbol') return '[' + k.toString() + ']';
  return IDENT.test(k) ? k : quote(k);
}

function inspect(v, depth, seen) {
  const t = typeof v;
  if (v === null) return 'null';
  if (t === 'undefined') return 'undefined';
  if (t === 'string') return quote(v);
  if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
  if (t === 'bigint') return v + 'n';
  if (t === 'boolean') return String(v);
  if (t === 'symbol') return v.toString();
  if (t === 'function') {
    let isClass = false;
    try { isClass = /^class[\s{]/.test(Function.prototype.toString.call(v)); } catch (e) {}
    const n = v.name;
    return isClass
      ? '[class ' + (n || '(anonymous)') + ']'
      : '[Function' + (n ? ': ' + n : ' (anonymous)') + ']';
  }

  if (seen.includes(v)) return '[Circular]';
  const name = ctorName(v);

  if (v instanceof Error) {
    const head = (v.name || 'Error') + ': ' + v.message;
    return depth > 0 ? '[' + head + ']' : head;
  }
  if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise { <pending> }';
  if (v instanceof WeakMap) return 'WeakMap { <items unknown> }';
  if (v instanceof WeakSet) return 'WeakSet { <items unknown> }';

  const isArr = Array.isArray(v);
  const isTyped = ArrayBuffer.isView(v) && !(v instanceof DataView);
  const isMap = v instanceof Map;
  const isSet = v instanceof Set;

  if (depth > MAX_DEPTH) {
    if (isArr) return '[Array]';
    return '[' + (name === null ? 'Object: null prototype' : name || 'Object') + ']';
  }

  const next = seen.concat([v]);
  const items = [];

  if (isArr || isTyped) {
    const len = v.length;
    let holes = 0;
    const flush = () => { if (holes) { items.push('<' + holes + ' empty item' + (holes > 1 ? 's' : '') + '>'); holes = 0; } };
    for (let i = 0; i < Math.min(len, MAX_ITEMS); i++) {
      if (!(i in v)) { holes++; continue; }
      flush();
      items.push(inspect(v[i], depth + 1, next));
    }
    flush();
    if (len > MAX_ITEMS) items.push('... ' + (len - MAX_ITEMS) + ' more item' + (len - MAX_ITEMS > 1 ? 's' : ''));
    // extra non-index props on arrays
    if (isArr) {
      Object.keys(v).filter((k) => !/^\d+$/.test(k)).forEach((k) => items.push(keyName(k) + ': ' + inspect(v[k], depth + 1, next)));
    }
    const prefix = isTyped ? name + '(' + len + ')' : name && name !== 'Array' ? name + '(' + len + ')' : '';
    return wrap('[', items, ']', prefix);
  }

  if (isMap) {
    let n = 0;
    v.forEach((val, key) => {
      if (n++ < MAX_ITEMS) items.push(inspect(key, depth + 1, next) + ' => ' + inspect(val, depth + 1, next));
    });
    return wrap('{', items, '}', 'Map(' + v.size + ')');
  }
  if (isSet) {
    let n = 0;
    v.forEach((val) => {
      if (n++ < MAX_ITEMS) items.push(inspect(val, depth + 1, next));
    });
    return wrap('{', items, '}', 'Set(' + v.size + ')');
  }

  const keys = Object.keys(v).concat(Object.getOwnPropertySymbols(v).filter((s) => Object.prototype.propertyIsEnumerable.call(v, s)));
  keys.slice(0, MAX_ITEMS).forEach((k) => {
    let rendered;
    try {
      const d = Object.getOwnPropertyDescriptor(v, k);
      if (d && (d.get || d.set)) rendered = d.get && d.set ? '[Getter/Setter]' : d.get ? '[Getter]' : '[Setter]';
      else rendered = inspect(v[k], depth + 1, next);
    } catch (e) {
      rendered = '[Unreadable]';
    }
    items.push(keyName(k) + ': ' + rendered);
  });
  if (keys.length > MAX_ITEMS) items.push('... ' + (keys.length - MAX_ITEMS) + ' more properties');

  let prefix = '';
  if (name === null) prefix = '[Object: null prototype]';
  else if (name && name !== 'Object') prefix = name;
  return wrap('{', items, '}', prefix);
}

function formatArgs(args) {
  const parts = [];
  let rest = args;
  if (typeof args[0] === 'string' && args.length > 1 && args[0].indexOf('%') !== -1) {
    let i = 1;
    const s = args[0].replace(/%([sdifoOjc%])/g, (m, c) => {
      if (c === '%') return '%';
      if (i >= args.length) return m;
      const a = args[i++];
      switch (c) {
        case 's': return typeof a === 'string' ? a : typeof a === 'object' && a !== null ? inspect(a, 1, []) : typeof a === 'symbol' ? a.toString() : String(a);
        case 'd': return typeof a === 'object' && a !== null ? 'NaN' : String(Number(a));
        case 'i': return typeof a === 'object' && a !== null ? 'NaN' : String(parseInt(a, 10));
        case 'f': return typeof a === 'symbol' ? 'NaN' : String(parseFloat(a));
        case 'j': try { return JSON.stringify(a); } catch (e) { return '[Circular]'; }
        case 'c': return '';
        default: return inspect(a, 0, []);
      }
    });
    parts.push(s);
    rest = args.slice(i);
  } else if (args.length > 0) {
    parts.push(typeof args[0] === 'string' ? args[0] : inspect(args[0], 0, []));
    rest = args.slice(1);
  }
  rest.forEach((a) => parts.push(typeof a === 'string' ? a : inspect(a, 0, [])));
  return parts.join(' ');
}

let indent = '';
function emit(level, text) {
  const out = indent ? text.split('\n').map((l) => indent + l).join('\n') : text;
  post({ type: 'log', level, text: out });
}

function table(data) {
  if (data === null || typeof data !== 'object') return emit('log', formatArgs([data]));
  const rows = Array.isArray(data) ? data.map((v, i) => [String(i), v]) : Object.keys(data).map((k) => [k, data[k]]);
  const cols = [];
  let hasValues = false;
  rows.forEach(([, v]) => {
    if (v !== null && typeof v === 'object') Object.keys(v).forEach((k) => { if (!cols.includes(k)) cols.push(k); });
    else hasValues = true;
  });
  const header = ['(index)'].concat(cols, hasValues ? ['Values'] : []);
  const body = rows.map(([idx, v]) => {
    const isObj = v !== null && typeof v === 'object';
    return [idx].concat(
      cols.map((c) => (isObj && c in v ? inspect(v[c], 1, []) : '')),
      hasValues ? [isObj ? '' : inspect(v, 1, [])] : []
    );
  });
  const widths = header.map((h, i) => Math.max(h.length, ...body.map((r) => r[i].length)) + 2);
  const center = (s, w) => { const l = Math.floor((w - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(w - s.length - l); };
  const H = '\u2500', V = '\u2502';
  const line = (l, m, r) => l + widths.map((w) => H.repeat(w)).join(m) + r;
  const row = (cells) => V + cells.map((c, i) => center(c, widths[i])).join(V) + V;
  emit('log', [line('\u250c', '\u252c', '\u2510'), row(header), line('\u251c', '\u253c', '\u2524')].concat(body.map(row), [line('\u2514', '\u2534', '\u2518')]).join('\n'));
}

const counts = {};
const timers = {};
self.console = {
  log: (...a) => emit('log', formatArgs(a)),
  info: (...a) => emit('info', formatArgs(a)),
  debug: (...a) => emit('log', formatArgs(a)),
  warn: (...a) => emit('warn', formatArgs(a)),
  error: (...a) => emit('error', formatArgs(a)),
  trace: (...a) => emit('log', 'Trace: ' + formatArgs(a)),
  dir: (o) => emit('log', inspect(o, 0, [])),
  table,
  assert: (cond, ...a) => { if (!cond) emit('error', 'Assertion failed' + (a.length ? ': ' + formatArgs(a) : '')); },
  group: (...a) => { if (a.length) emit('log', formatArgs(a)); indent += '  '; },
  groupCollapsed: (...a) => { if (a.length) emit('log', formatArgs(a)); indent += '  '; },
  groupEnd: () => { indent = indent.slice(0, -2); },
  clear: () => post({ type: 'clear' }),
  count: (label = 'default') => { counts[label] = (counts[label] || 0) + 1; emit('log', label + ': ' + counts[label]); },
  countReset: (label = 'default') => { counts[label] = 0; },
  time: (label = 'default') => { timers[label] = performance.now(); },
  timeEnd: (label = 'default') => { if (label in timers) { emit('log', label + ': ' + (performance.now() - timers[label]).toFixed(3) + 'ms'); delete timers[label]; } },
  timeLog: (label = 'default') => { if (label in timers) emit('log', label + ': ' + (performance.now() - timers[label]).toFixed(3) + 'ms'); },
};

// Track pending timers so we know when async code has really finished.
const timeouts = new Set();
const intervals = new Set();
const rawSetTimeout = self.setTimeout.bind(self);
const rawClearTimeout = self.clearTimeout.bind(self);
const rawSetInterval = self.setInterval.bind(self);
const rawClearInterval = self.clearInterval.bind(self);
self.setTimeout = (fn, ms, ...args) => {
  if (typeof fn !== 'function') return 0;
  const id = rawSetTimeout((...x) => { timeouts.delete(id); return fn(...x); }, ms, ...args);
  timeouts.add(id);
  return id;
};
self.clearTimeout = (id) => { timeouts.delete(id); rawClearTimeout(id); };
self.setInterval = (fn, ms, ...args) => {
  if (typeof fn !== 'function') return 0;
  const id = rawSetInterval(fn, ms, ...args);
  intervals.add(id);
  return id;
};
self.clearInterval = (id) => { intervals.delete(id); rawClearInterval(id); };

// Make DataCloneError messages read like they do on a normal page.
const rawStructuredClone = self.structuredClone && self.structuredClone.bind(self);
if (rawStructuredClone) {
  self.structuredClone = function structuredClone(value, options) {
    try {
      return rawStructuredClone(value, options);
    } catch (e) {
      try {
        if (e && typeof e.message === 'string') {
          Object.defineProperty(e, 'message', { value: e.message.replace(/WorkerGlobalScope/g, 'Window'), configurable: true });
        }
      } catch (inner) {}
      throw e;
    }
  };
}

// The wrapper head is exactly one line, so user line N is blob line N + 1.
const LINE_OFFSET = 1;
let userUrl = '';
function userLine(stack) {
  const re = /(blob:[^\s)]+?):(\d+):(\d+)/g;
  let m;
  while ((m = re.exec(stack))) {
    if (m[1] === userUrl) {
      const line = Number(m[2]) - LINE_OFFSET;
      return line > 0 ? line : null;
    }
  }
  return null;
}
function describeError(e) {
  if (e && typeof e === 'object' && 'message' in e) {
    const name = String(e.name || 'Error');
    let message = String(e.message)
      .replace(/^Failed to execute 'importScripts' on 'WorkerGlobalScope': /, '')
      .replace(/WorkerGlobalScope/g, 'Window');
    if (name === 'EvalError' && /Content Security Policy/.test(message)) {
      message = 'eval() and new Function() are disabled in the playground sandbox.';
    }
    return { name, message, line: name === 'SyntaxError' ? null : userLine(String(e.stack || '')) };
  }
  return { name: 'Uncaught', message: typeof e === 'string' ? e : inspect(e, 0, []), line: null };
}

function report(e, prefix) {
  const d = describeError(e);
  post({ type: 'error', name: d.name, message: (prefix || '') + d.message, line: d.line });
}

self.addEventListener('error', (e) => {
  e.preventDefault();
  report(e.error || { name: 'Error', message: e.message });
});
self.addEventListener('unhandledrejection', (e) => {
  e.preventDefault();
  report(e.reason, 'Uncaught (in promise) ');
});

function afterSettled() {
  post({ type: 'settled' });
  const poll = () => {
    if (timeouts.size === 0 && intervals.size === 0) post({ type: 'done' });
    else rawSetTimeout(poll, 20);
  };
  // Give the engine a moment to raise unhandledrejection events before finishing.
  rawSetTimeout(poll, 30);
}
self.__shallow/deepCopy_ok = () => afterSettled();
self.__shallow/deepCopy_fail = (e) => { report(e); afterSettled(); };

const WRAP_HEAD = '(async () => { "use strict";\n';
const WRAP_TAIL = '\n})().then(self.__shallow/deepCopy_ok, self.__shallow/deepCopy_fail);';

self.onmessage = (ev) => {
  const code = ev.data && ev.data.code;
  if (typeof code !== 'string') return;
  let url;
  try {
    url = URL.createObjectURL(new Blob([WRAP_HEAD + code + WRAP_TAIL], { type: 'text/javascript;charset=utf-8' }));
    userUrl = url;
    importScripts(url);
  } catch (e) {
    // Syntax errors surface here, before any user code has run.
    report(e);
    afterSettled();
  } finally {
    try { URL.revokeObjectURL(url); } catch (e) {}
  }
};
})();
`;

function safeForScript(json) {
  // Escape every "<" so the JSON can never close or confuse the inline script tag.
  return json
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Builds the srcdoc for the sandbox iframe. The user's code is passed as
 * base64 so it never has to be escaped into HTML or script text.
 */
export function buildSrcDoc({ token, codeBase64, timeoutMs }) {
  const runtime = `
(function () {
  var TOKEN = ${safeForScript(JSON.stringify(token))};
  var TIMEOUT = ${Number(timeoutMs) || 5000};
  var CODE_B64 = ${safeForScript(JSON.stringify(codeBase64))};
  var WORKER_SRC = ${safeForScript(JSON.stringify(WORKER_SOURCE))};
  var finished = false, settled = false, worker = null, timer = null, started = 0;

  function send(m) { m.token = TOKEN; parent.postMessage(m, "*"); }
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try { worker && worker.terminate(); } catch (e) {}
    send({ type: "finished", ms: Math.round(performance.now() - started) });
  }

  try {
    var bin = atob(CODE_B64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var code = new TextDecoder().decode(bytes);

    var url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript;charset=utf-8" }));
    worker = new Worker(url);
    worker.onmessage = function (e) {
      var d = e.data || {};
      if (d.type === "settled") { settled = true; return; }
      if (d.type === "done") { finish(); return; }
      send(d);
    };
    worker.onerror = function (e) {
      if (e.preventDefault) e.preventDefault();
      send({ type: "error", name: "Error", message: e.message || "Script failed to load", line: null });
      finish();
    };
    started = performance.now();
    timer = setTimeout(function () {
      send({ type: "timeout", settled: settled, ms: TIMEOUT });
      finish();
    }, TIMEOUT);
    worker.postMessage({ code: code });
  } catch (err) {
    send({ type: "error", name: "SandboxError", message: "Could not start the sandbox: " + (err && err.message) });
    finish();
  }
})();`;

  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:"></head><body><script>${runtime.replace(
    /<\/script/gi,
    "<\\/script",
  )}</script></body></html>`;
}
