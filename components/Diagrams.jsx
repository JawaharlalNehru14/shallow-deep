"use client";

import { useId, useState } from "react";
import { RotateCcw } from "lucide-react";

const INITIAL = { aName: "Asha", aCity: "Pune", bName: "Asha", bCity: "Pune" };

function Arrow({ d, id, dashed, accent }) {
  return (
    <path
      d={d}
      fill="none"
      strokeWidth="1.5"
      strokeDasharray={dashed ? "4 4" : undefined}
      className={accent ? "stroke-accent" : "stroke-subtle"}
      markerEnd={`url(#${id})`}
    />
  );
}

function ObjBox({ x, y, w = 210, h = 84, label, name, nameChanged, accent }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" className={`fill-surface ${accent ? "stroke-accent" : "stroke-border"}`} strokeWidth="1.5" />
      <text x={x + 12} y={y + 19} className="fill-subtle" fontSize="11" fontFamily="var(--font-mono)">{label}</text>
      <text x={x + 12} y={y + 44} fontSize="13" fontFamily="var(--font-mono)" className="fill-muted">
        name: <tspan className={nameChanged ? "fill-warn" : "fill-fg"}>"{name}"</tspan>
      </text>
      <text x={x + 12} y={y + 68} fontSize="13" fontFamily="var(--font-mono)" className="fill-muted">address:</text>
      <circle cx={x + w - 14} cy={y + 64} r="4" className="fill-accent" />
    </g>
  );
}

function NestedBox({ x, y, label, city, changed, shared }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="190"
        height="62"
        rx="6"
        className={`fill-surface ${shared ? "stroke-warn" : "stroke-border"}`}
        strokeWidth="1.5"
        strokeDasharray={shared ? "5 3" : undefined}
      />
      <text x={x + 12} y={y + 19} className="fill-subtle" fontSize="11" fontFamily="var(--font-mono)">{label}</text>
      <text x={x + 12} y={y + 43} fontSize="13" fontFamily="var(--font-mono)" className="fill-muted">
        city: <tspan className={changed ? "fill-warn" : "fill-fg"}>"{city}"</tspan>
      </text>
    </g>
  );
}

/**
 * Interactive diagram of what `original` and `copy` point at.
 * mode="shallow": the nested address object is shared.
 * mode="deep":    the nested address object is duplicated.
 * Buttons apply real mutations to the diagram's own state.
 */
export function CopyDiagram({ mode = "shallow" }) {
  const uid = useId().replace(/:/g, "");
  const [s, setS] = useState(INITIAL);
  const shallow = mode === "shallow";
  const changedCity = s.aCity !== INITIAL.aCity || s.bCity !== INITIAL.bCity;

  function setName() {
    setS((p) => ({ ...p, bName: "Meera" }));
  }
  function setCity() {
    setS((p) => (shallow ? { ...p, aCity: "Austin", bCity: "Austin" } : { ...p, bCity: "Austin" }));
  }

  const note = !changedCity && s.bName === INITIAL.bName
    ? shallow
      ? "Two parent objects, but both addresses point at one shared nested object."
      : "Two parent objects, each with its own independent nested object."
    : shallow
    ? changedCity
      ? "The nested object is shared, so changing it through copy also changed original."
      : "Only copy's top-level name changed. original is untouched."
    : changedCity
    ? "The nested objects are independent, so original is untouched."
    : "Only copy's top-level name changed. original is untouched.";

  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-border bg-surface">
      <figcaption className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <span className="mr-auto text-[13px] font-medium text-fg">
          {shallow ? "Shallow copy: " : "Deep copy: "}
          <span className="font-mono text-xs text-muted">{shallow ? "{ ...original }" : "structuredClone(original)"}</span>
        </span>
        <button type="button" className="btn" onClick={setName} disabled={s.bName !== INITIAL.bName}>
          <span className="font-mono text-xs">copy.name = "Meera"</span>
        </button>
        <button type="button" className="btn" onClick={setCity} disabled={changedCity}>
          <span className="font-mono text-xs">copy.address.city = "Austin"</span>
        </button>
        <button type="button" className="btn-ghost" onClick={() => setS(INITIAL)} aria-label="Reset diagram">
          <RotateCcw size={14} />
        </button>
      </figcaption>

      <div className="overflow-x-auto">
        <svg viewBox="0 0 700 250" className="mx-auto block h-auto min-w-[600px] w-full" role="img" aria-label={`Diagram: ${note}`}>
          <defs>
            <marker id={`${uid}-a`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="fill-subtle" />
            </marker>
            <marker id={`${uid}-b`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="fill-accent" />
            </marker>
          </defs>

          {/* variables */}
          <rect x="10" y="38" width="88" height="30" rx="15" className="fill-raised stroke-border" />
          <text x="54" y="58" textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" className="fill-fg">original</text>
          <rect x="10" y="168" width="88" height="30" rx="15" className="fill-raised stroke-border" />
          <text x="54" y="188" textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" className="fill-fg">copy</text>

          <Arrow id={`${uid}-a`} d="M98 53 L 196 53" />
          <Arrow id={`${uid}-a`} d="M98 183 L 196 183" />

          <ObjBox x={200} y={12} label="object #1" name={s.aName} nameChanged={s.aName !== INITIAL.aName} />
          <ObjBox x={200} y={142} label="object #2 (new)" name={s.bName} nameChanged={s.bName !== INITIAL.bName} accent />

          {shallow ? (
            <>
              <Arrow id={`${uid}-b`} accent d={`M${200 + 210 - 14} 76 C 470 76, 470 110, 490 120`} />
              <Arrow id={`${uid}-b`} accent d={`M${200 + 210 - 14} 206 C 470 206, 470 170, 490 150`} />
              <NestedBox x={494} y={104} label="address (shared)" city={s.aCity} changed={changedCity} shared />
              <text x="494" y="190" fontSize="12" className="fill-warn">one object, two owners</text>
            </>
          ) : (
            <>
              <Arrow id={`${uid}-b`} accent d={`M${200 + 210 - 14} 76 C 470 76, 470 52, 490 46`} />
              <Arrow id={`${uid}-b`} accent d={`M${200 + 210 - 14} 206 C 470 206, 470 182, 490 176`} />
              <NestedBox x={494} y={16} label="address #1" city={s.aCity} changed={s.aCity !== INITIAL.aCity} />
              <NestedBox x={494} y={146} label="address #2 (new)" city={s.bCity} changed={s.bCity !== INITIAL.bCity} />
            </>
          )}
        </svg>
      </div>

      <p className="border-t border-border px-4 py-3 text-[13px] leading-6 text-muted" role="status">
        {note}
      </p>
    </figure>
  );
}

function Node({ x, y, w = 150, label, lines, tone = "default", dashed }) {
  const stroke = tone === "new" ? "stroke-accent" : tone === "shared" ? "stroke-good" : "stroke-border";
  const h = 24 + lines.length * 20;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" className={`fill-surface ${stroke}`} strokeWidth="1.5" strokeDasharray={dashed ? "5 3" : undefined} />
      <text x={x + 10} y={y + 17} fontSize="11" fontFamily="var(--font-mono)" className="fill-subtle">{label}</text>
      {lines.map((l, i) => (
        <text key={i} x={x + 10} y={y + 38 + i * 20} fontSize="12.5" fontFamily="var(--font-mono)" className="fill-fg">{l}</text>
      ))}
    </g>
  );
}

/**
 * Structural sharing: after `setState(p => ({...p, address: {...p.address, city}}))`
 * only the objects along the changed path are new. Everything else is reused.
 */
export function SharingDiagram() {
  const uid = useId().replace(/:/g, "");
  const [updated, setUpdated] = useState(false);

  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-border bg-surface">
      <figcaption className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <span className="mr-auto text-[13px] font-medium text-fg">Immutable update with structural sharing</span>
        <button type="button" className="btn-primary" onClick={() => setUpdated((u) => !u)}>
          {updated ? "Undo update" : "Apply: change address.city"}
        </button>
      </figcaption>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 640 270" className="mx-auto block h-auto min-w-[560px] w-full" role="img"
          aria-label={updated ? "After the update, a new root and a new address exist while skills is reused." : "Before the update: one root object with address and skills."}>
          <defs>
            <marker id={`${uid}-m`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="fill-subtle" />
            </marker>
          </defs>

          {/* previous state */}
          <text x="10" y="14" fontSize="11" className="fill-subtle">PREVIOUS STATE</text>
          <Node x={10} y={64} label="root (prev)" lines={["name", "address", "skills"]} />
          <Node x={290} y={22} w={170} label="address (prev)" lines={['city: "Pune"']} />
          <Node x={290} y={110} w={170} label="skills" lines={['["React", "Next.js"]']} tone={updated ? "shared" : "default"} />
          <path d="M160 100 C 220 100, 230 56, 288 52" fill="none" strokeWidth="1.5" className="stroke-subtle" markerEnd={`url(#${uid}-m)`} />
          <path d="M160 120 C 220 120, 230 140, 288 140" fill="none" strokeWidth="1.5" className="stroke-subtle" markerEnd={`url(#${uid}-m)`} />

          {updated && (
            <g className="fade-in">
              <text x="10" y="196" fontSize="11" className="fill-subtle">NEXT STATE</text>
              <Node x={10} y={208} label="root (new)" lines={[]} tone="new" />
              <Node x={290} y={198} w={170} label="address (new)" lines={['city: "Austin"']} tone="new" />
              <path d="M160 222 C 220 222, 230 226, 288 226" fill="none" strokeWidth="1.5" className="stroke-accent" markerEnd={`url(#${uid}-m)`} />
              <path d="M160 222 C 230 200, 240 170, 288 152" fill="none" strokeWidth="1.5" strokeDasharray="5 3" className="stroke-good" markerEnd={`url(#${uid}-m)`} />
              <text x="480" y="48" fontSize="12" className="fill-subtle">unchanged, kept in memory</text>
              <text x="480" y="132" fontSize="12" className="fill-good">reused by both versions</text>
              <text x="480" y="224" fontSize="12" className="fill-accent">new object, new reference</text>
            </g>
          )}
        </svg>
      </div>
      <p className="border-t border-border px-4 py-3 text-[13px] leading-6 text-muted" role="status">
        {updated
          ? "Only the objects on the path to the change are recreated (root and address). skills keeps its old reference, so React.memo and dependency arrays see it as unchanged."
          : "Before the update there is a single tree. Press the button to see which parts an immutable update recreates."}
      </p>
    </figure>
  );
}
