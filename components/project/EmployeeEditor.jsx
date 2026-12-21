"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, RotateCcw, Save, Plus, X, ShieldCheck } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { changedLines, getStrategy, makeEmployee, snapshot, strategies } from "@/lib/employeeStrategies";

function initialStore(strategyId) {
  const saved = makeEmployee();
  const strategy = getStrategy(strategyId);
  return {
    saved,
    draft: strategy.createDraft(saved),
    baseline: snapshot(saved), // what `saved` looked like at the last Save or factory reset
    lastEdit: null, // reference reuse info for the most recent edit
    notice: null,
  };
}

function Field({ label, id, children, error }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-bad" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Initials({ name }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-raised text-sm font-semibold text-fg">
      {letters || "?"}
    </div>
  );
}

function DataPanel({ title, subtitle, data, baselineLines, tone }) {
  const text = snapshot(data);
  const lines = text.split("\n");
  const flagged = changedLines(lines, baselineLines);
  const marks = {};
  flagged.forEach((f, i) => {
    if (f) marks[i + 1] = tone;
  });
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-fg">{title}</h3>
        <span className="truncate text-[11px] text-subtle">{subtitle}</span>
      </div>
      <CodeBlock code={text} title={title.toLowerCase().replace(/\s+/g, "-") + ".json"} marks={marks} className="!my-0" />
    </div>
  );
}

function RefRow({ label, shared }) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2 pr-3 font-mono text-[12px] text-muted">{label}</td>
      <td className="py-2 text-right">
        <span
          className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[11px] ${
            shared ? "bg-warn/15 text-warn" : "bg-good/15 text-good"
          }`}
        >
          {shared ? "true (shared)" : "false (independent)"}
        </span>
      </td>
    </tr>
  );
}

export default function EmployeeEditor() {
  const [strategyId, setStrategyId] = useState("shallow");
  const [store, setStore] = useState(() => initialStore("shallow"));
  const [skillInput, setSkillInput] = useState("");
  const [skillError, setSkillError] = useState("");

  const strategy = getStrategy(strategyId);
  const { saved, draft, baseline, lastEdit, notice } = store;

  const baselineLines = useMemo(() => baseline.split("\n"), [baseline]);
  const leaked = snapshot(saved) !== baseline;
  const dirty = snapshot(draft) !== snapshot(saved);

  const errors = {
    name: draft.name.trim() ? "" : "Name is required.",
    email: /^\S+@\S+\.\S+$/.test(draft.email) ? "" : "Enter a valid email address.",
    experience:
      Number.isFinite(Number(draft.experience)) && Number(draft.experience) >= 0 && String(draft.experience) !== ""
        ? ""
        : "Experience must be zero or more years.",
  };
  const hasErrors = Object.values(errors).some(Boolean);

  function edit(op) {
    // Runs in an event handler (never inside a state updater), so the
    // deliberate mutation in the shallow strategy happens exactly once.
    const prev = draft;
    const next = strategy.apply(prev, op);
    setStore((s) => ({
      ...s,
      draft: next,
      notice: null,
      lastEdit: {
        root: prev !== next,
        address: prev.address !== next.address,
        skills: prev.skills !== next.skills,
      },
    }));
  }

  function selectStrategy(id) {
    setStrategyId(id);
    setStore(initialStore(id));
    setSkillInput("");
    setSkillError("");
  }

  function save() {
    if (hasErrors) return;
    const nextSaved = strategy.commit(draft);
    setStore((s) => ({
      ...s,
      saved: nextSaved,
      draft: strategy.createDraft(nextSaved),
      baseline: snapshot(nextSaved),
      lastEdit: null,
      notice: "Saved. The original now matches the draft.",
    }));
  }

  function reset() {
    setStore((s) => ({
      ...s,
      draft: strategy.createDraft(s.saved),
      lastEdit: null,
      notice:
        snapshot(s.saved) !== s.baseline
          ? "Reset restored the draft from the original, but the original had already been corrupted, so nothing came back."
          : "Draft reset to the original.",
    }));
  }

  function addSkill() {
    const skill = skillInput.trim();
    if (!skill) {
      setSkillError("Type a skill first.");
      return;
    }
    if (draft.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setSkillError(`"${skill}" is already in the list.`);
      return;
    }
    setSkillError("");
    setSkillInput("");
    edit({ type: "addSkill", skill });
  }

  return (
    <div className="space-y-8">
      {/* Strategy picker */}
      <section aria-labelledby="strategy-heading">
        <h2 id="strategy-heading" className="eyebrow mb-3">
          1. Choose how copies are made
        </h2>
        <div role="radiogroup" aria-labelledby="strategy-heading" className="grid gap-2 sm:grid-cols-3">
          {strategies.map((s) => {
            const active = s.id === strategyId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => selectStrategy(s.id)}
                className={`rounded-lg border p-3.5 text-left transition-colors ${
                  active ? "border-fg/50 bg-raised" : "border-border bg-surface hover:border-subtle/60 hover:bg-raised/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-fg">{s.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
                      s.id === "shallow"
                        ? "bg-bad/15 text-bad"
                        : s.id === "immutable"
                        ? "bg-good/15 text-good"
                        : "bg-warn/15 text-warn"
                    }`}
                  >
                    {s.tag}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 max-w-3xl text-[14px] leading-6 text-muted">{strategy.summary}</p>
        <CodeBlock code={strategy.snippet} title={`${strategy.id}-strategy.js`} className="!mb-0" />
        <p className="mt-3 text-[13px] leading-6 text-subtle">
          <span className="font-medium text-muted">Try this: </span>
          {strategy.tryThis}
        </p>
      </section>

      {/* Status banners */}
      <div aria-live="polite" className="space-y-2">
        {leaked ? (
          <div className="flex items-start gap-3 rounded-lg border border-bad/50 bg-bad/[0.07] px-4 py-3 text-[14px] leading-6 text-muted">
            <AlertTriangle size={16} className="mt-1 shrink-0 text-bad" aria-hidden="true" />
            <p>
              <strong className="font-medium text-fg">The original was modified without pressing Save.</strong> The draft
              shares its nested address and skills with the original, so the edit reached back into it. Lines marked in red
              below changed on the original.
            </p>
          </div>
        ) : dirty ? (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-[14px] text-muted">
            <ShieldCheck size={16} className="shrink-0 text-good" aria-hidden="true" />
            Unsaved changes. The original is untouched.
          </div>
        ) : null}
        {notice && (
          <div className="flex items-center gap-3 rounded-lg border border-good/40 bg-good/[0.06] px-4 py-3 text-[14px] text-muted">
            <Check size={16} className="shrink-0 text-good" aria-hidden="true" />
            {notice}
          </div>
        )}
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        {/* Editor form */}
        <section aria-labelledby="form-heading" className="min-w-0">
          <h2 id="form-heading" className="eyebrow mb-3">
            2. Edit the employee
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            className="space-y-5 rounded-lg border border-border bg-surface p-5"
            noValidate
          >
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Initials name={draft.name} />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-fg">{draft.name || "Unnamed"}</p>
                <p className="truncate text-xs text-muted">
                  {[draft.address.city, draft.address.country].filter(Boolean).join(", ") || "No location"} ·{" "}
                  {draft.experience || 0} yrs experience
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Field label="Name" id="emp-name" error={errors.name}>
                <input id="emp-name" className="field" value={draft.name} onChange={(e) => edit({ type: "field", key: "name", value: e.target.value })} />
              </Field>
              <Field label="Experience (years)" id="emp-exp" error={errors.experience}>
                <input
                  id="emp-exp"
                  type="number"
                  min="0"
                  step="1"
                  className="field"
                  value={draft.experience}
                  onChange={(e) => edit({ type: "field", key: "experience", value: e.target.value === "" ? "" : Number(e.target.value) })}
                />
              </Field>
              <Field label="Email" id="emp-email" error={errors.email}>
                <input id="emp-email" type="email" className="field" value={draft.email} onChange={(e) => edit({ type: "field", key: "email", value: e.target.value })} />
              </Field>
              <Field label="Phone" id="emp-phone">
                <input id="emp-phone" type="tel" className="field" value={draft.phone} onChange={(e) => edit({ type: "field", key: "phone", value: e.target.value })} />
              </Field>
            </div>

            <fieldset className="rounded-md border border-border p-4">
              <legend className="px-1.5 text-xs font-medium text-muted">Address (nested object)</legend>
              <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                {[
                  ["city", "City"],
                  ["state", "State"],
                  ["country", "Country"],
                ].map(([key, label]) => (
                  <Field key={key} label={label} id={`emp-${key}`}>
                    <input
                      id={`emp-${key}`}
                      className="field"
                      value={draft.address[key]}
                      onChange={(e) => edit({ type: "address", key, value: e.target.value })}
                    />
                  </Field>
                ))}
              </div>
            </fieldset>

            <fieldset className="rounded-md border border-border p-4">
              <legend className="px-1.5 text-xs font-medium text-muted">Skills (nested array)</legend>
              <ul className="mb-3 flex flex-wrap gap-2" aria-label="Skills">
                {draft.skills.length === 0 && <li className="text-xs text-subtle">No skills yet.</li>}
                {draft.skills.map((skill) => (
                  <li
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-raised py-1 pl-2.5 pr-1 text-[13px] text-fg"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => edit({ type: "removeSkill", skill })}
                      className="rounded p-0.5 text-subtle transition-colors hover:bg-border hover:text-fg"
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={13} />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <input
                  className="field"
                  aria-label="New skill"
                  placeholder="Add a skill"
                  value={skillInput}
                  onChange={(e) => {
                    setSkillInput(e.target.value);
                    if (skillError) setSkillError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <button type="button" className="btn !h-9 shrink-0" onClick={addSkill}>
                  <Plus size={14} /> Add
                </button>
              </div>
              {skillError && (
                <p className="mt-1.5 text-xs text-bad" role="alert">
                  {skillError}
                </p>
              )}
            </fieldset>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button type="submit" className="btn-primary" disabled={!dirty || hasErrors}>
                <Save size={14} /> Save
              </button>
              <button type="button" className="btn" onClick={reset} disabled={!dirty && !leaked}>
                <RotateCcw size={14} /> Reset
              </button>
              <button type="button" className="btn-ghost ml-auto" onClick={() => selectStrategy(strategyId)}>
                Restore demo data
              </button>
            </div>
          </form>
        </section>

        {/* Data panels */}
        <section aria-labelledby="data-heading" className="min-w-0">
          <h2 id="data-heading" className="eyebrow mb-3">
            3. Compare original and edited data
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <DataPanel title="Original" subtitle="saved" data={saved} baselineLines={baselineLines} tone="bad" />
            <DataPanel title="Edited" subtitle="draft" data={draft} baselineLines={baselineLines} tone="good" />
          </div>
          <p className="mt-3 text-xs text-subtle">
            Red marks lines that changed on the <strong className="font-medium text-muted">original</strong> since it was
            last saved. Green marks lines that differ in the draft.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-surface p-4">
              <h3 className="text-[13px] font-semibold text-fg">Reference check</h3>
              <p className="mb-2 mt-0.5 text-xs text-subtle">Is the draft sharing objects with the original?</p>
              <table className="w-full">
                <tbody>
                  <RefRow label="draft === original" shared={draft === saved} />
                  <RefRow label="draft.address === original.address" shared={draft.address === saved.address} />
                  <RefRow label="draft.skills === original.skills" shared={draft.skills === saved.skills} />
                </tbody>
              </table>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h3 className="text-[13px] font-semibold text-fg">Last edit</h3>
              <p className="mb-2 mt-0.5 text-xs text-subtle">Which references changed compared with the previous draft?</p>
              {lastEdit ? (
                <table className="w-full">
                  <tbody>
                    {[
                      ["root object", lastEdit.root],
                      ["address object", lastEdit.address],
                      ["skills array", lastEdit.skills],
                    ].map(([label, replaced]) => (
                      <tr key={label} className="border-b border-border last:border-0">
                        <td className="py-2 pr-3 font-mono text-[12px] text-muted">{label}</td>
                        <td className="py-2 text-right">
                          <span
                            className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] ${
                              replaced ? "bg-accent/15 text-accent" : "bg-raised text-muted"
                            }`}
                          >
                            {replaced ? "new reference" : "reused"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="py-3 text-xs text-subtle">Make an edit to see this.</p>
              )}
              {lastEdit && strategy.id === "deep" && (
                <p className="mt-2 text-xs text-warn">Everything is new, so React.memo children would re-render.</p>
              )}
              {lastEdit && strategy.id === "immutable" && (
                <p className="mt-2 text-xs text-good">Only the changed path is new. The rest is reused.</p>
              )}
              {lastEdit && strategy.id === "shallow" && (
                <p className="mt-2 text-xs text-bad">
                  Nested references are never replaced, which is exactly why they stay shared.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
