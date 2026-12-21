# shallow/deepCopy

An interactive course on **shallow copy vs deep copy in JavaScript**, written for React developers.

- 5 chapters: references, shallow copy, deep copy, comparison, copying in React state
- Knowledge checks and code challenges (expected output unlocks after you run your attempt)
- **Code playground**: edit and run JavaScript with a real console, in an isolated sandbox
- **Employee Profile Editor**: a working React app with three strategies (shallow bug, `structuredClone`, immutable updates)
- 8 interview questions with short answers and runnable examples
- Dark and light themes, progress tracking saved in `localStorage`

Stack: Next.js 15 (App Router), React 19, JavaScript, Tailwind CSS 3, `lucide-react`. No other runtime dependencies.

## Getting started

Requires Node.js 18.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build
npm start          # serve the production build
```

## Project structure

```
app/
  layout.jsx                 root layout, theme bootstrap, progress provider
  page.jsx                   landing page
  chapters/[slug]/page.jsx   chapter route (statically generated)
  playground/page.jsx        code playground
  project/page.jsx           Employee Profile Editor
  interview/page.jsx         interview questions
components/
  chapters/                  the five chapters' content
  project/EmployeeEditor.jsx the interactive project
  Playground.jsx, Try.jsx, Challenge.jsx, CodeEditor.jsx, ConsolePanel.jsx
  Diagrams.jsx, KnowledgeCheck.jsx, Shell.jsx, ...
lib/
  sandboxRuntime.js          the sandbox page and worker source (see below)
  sandbox.js                 host side of the sandbox
  useRunner.js               React hook that owns console output
  employeeStrategies.js      the three copy/update strategies
  examples.js                playground examples
  chapters.js                chapter metadata
```

To add a chapter: add an entry to `lib/chapters.js`, create a component in `components/chapters/`, and register it in
the `content` map in `app/chapters/[slug]/page.jsx`.

## How the playground runs code safely

User code never runs through `eval()` or `new Function()`.

1. Each run creates a hidden `<iframe sandbox="allow-scripts">`. Without `allow-same-origin` it has an opaque origin,
   so it cannot read the site's cookies, storage or DOM.
2. The iframe has a Content Security Policy of `default-src 'none'`. There is no network access, and because
   `unsafe-eval` is not allowed, `eval()` and `new Function()` throw inside the sandbox.
3. Inside the iframe the code runs in a **Web Worker**, so an infinite loop cannot freeze the page. The host stops it
   after 5 seconds and terminates the worker.
4. The worker replaces `console` with a formatter modelled on Node's `util.inspect` and posts output back with
   `postMessage`. The host only accepts messages from its own iframe that carry a per-run token.

Supported: `console.log/info/warn/error/table/group/count/time`, `async`/`await` (including top-level), timers,
`structuredClone`, Maps, Sets, Dates, circular references. Not available: network, DOM, storage.

## Deploying to Vercel

**Option A: Git (recommended)**

1. Push this folder to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Leave the defaults. Vercel detects Next.js (`npm install`, `npm run build`, output handled automatically).
4. Click **Deploy**. No environment variables are required.

**Option B: Vercel CLI**

```bash
npm i -g vercel
vercel          # first deploy (preview)
vercel --prod   # production deploy
```

Every page is statically generated, so no server runtime configuration is needed. Pushes to your main branch redeploy
automatically.

## Troubleshooting

- **Playground shows "Stopped after 5s"**: the code did not finish. Look for an infinite loop or a never-ending
  interval.
- **Sandbox seems blocked on a deployed site**: if you add your own security headers, do not set a
  `Content-Security-Policy` that forbids `blob:` workers or `frame-src`/`child-src` for `srcdoc` iframes, or the
  playground will not start.
- **Progress reset**: progress lives in the browser's `localStorage`. It is per-browser and clears with site data.
