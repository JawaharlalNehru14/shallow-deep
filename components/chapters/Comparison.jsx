import Link from "next/link";
import { H2, H3, P, C, UL, Callout, DataTable } from "@/components/Prose";
import CodeBlock from "@/components/CodeBlock";
import Try from "@/components/Try";
import KnowledgeCheck from "@/components/KnowledgeCheck";

export default function Comparison() {
  return (
    <>
      <P>
        You now know both tools. This chapter is about choosing between them, which in frontend work is mostly a
        question of data shape, size and intent.
      </P>

      <H2 id="table">Side-by-side comparison</H2>
      <DataTable
        head={["", "Shallow copy", "Deep copy"]}
        rows={[
          ["Syntax", "{ ...obj }, [...arr], Object.assign()", "structuredClone(obj)"],
          ["What is new", "Only the top-level container", "Every nested object and array"],
          ["Nested objects", "Shared with the original", "Independent"],
          ["Speed / memory", "Cheap: copies one level", "Proportional to total data size"],
          ["Preserves references", "All nested references kept", "None kept (new references everywhere)"],
          ["Functions in data", "Copied by reference, fine", "Throws DataCloneError"],
          ["Class instances", "Spread loses prototype too", "Becomes a plain object"],
          ["Safe to mutate nested values", "No", "Yes"],
          ["Works well with React.memo", "Yes: unchanged parts keep identity", "No: everything looks changed"],
        ]}
      />

      <H2 id="decide">How to decide</H2>
      <Try
        title="decision.js"
        minLines={16}
        code={`const state = {
  user: { name: "Asha", address: { city: "Pune" } },
  skills: ["React"],
};

// 1. Changing a top-level field only -> shallow copy is enough
const a = { ...state, skills: ["React", "Next.js"] };
console.log("user reused:", a.user === state.user);

// 2. Changing a nested field -> copy each level on the path
const b = {
  ...state,
  user: { ...state.user, address: { ...state.user.address, city: "Austin" } },
};
console.log("user new:", b.user !== state.user);
console.log("skills reused:", b.skills === state.skills);

// 3. You need a fully independent snapshot -> deep copy
const snapshot = structuredClone(state);
console.log("nothing shared:", snapshot.user !== state.user && snapshot.skills !== state.skills);`}
      />

      <H3>Rules of thumb</H3>
      <UL>
        <li>
          <strong>Default to immutable updates</strong> (targeted spreads). They copy only what changes.
        </li>
        <li>
          <strong>Use a shallow copy</strong> for flat objects, or when you will not touch nested values.
        </li>
        <li>
          <strong>Use structuredClone</strong> when you need an independent working copy you will freely mutate, such as
          a form draft, an undo snapshot or data handed to a worker.
        </li>
        <li>
          <strong>Reach for a library</strong> (Immer, lodash <C>cloneDeep</C>) when data contains functions or class
          instances that must survive.
        </li>
      </UL>

      <H2 id="use-cases">Real frontend use cases</H2>
      <DataTable
        head={["Scenario", "Approach", "Why"]}
        rows={[
          ["Toggle a todo's done flag in useState", "Shallow + targeted spread", "Only one item changes, others keep identity"],
          ["Edit-profile form with Save / Cancel", "structuredClone for the draft", "Edit freely, discard to cancel, original untouched"],
          ["Undo / redo history", "Immutable updates (or snapshots)", "Each version shares unchanged parts to save memory"],
          ["Merging config with defaults", "Spread; nest spreads as needed", "Small objects, intent is explicit"],
          ["Sending data to a Web Worker", "Nothing: postMessage clones for you", "It uses the structured clone algorithm internally"],
          ["Caching an API response", "structuredClone on read or write", "Prevents callers mutating the cache"],
          ["Props that include callbacks", "Shallow / immutable", "structuredClone would throw"],
        ]}
      />

      <Callout kind="tip" title="See it in action">
        The <Link href="/project" className="text-accent underline-offset-2 hover:underline">Employee Profile Editor</Link>{" "}
        lets you run the same edit with a shallow copy, a deep copy and an immutable update, then inspect what happened
        to the original data.
      </Callout>

      <H2 id="interview">Common interview questions</H2>
      <P>
        The short version below. The{" "}
        <Link href="/interview" className="text-accent underline-offset-2 hover:underline">interview section</Link>{" "}
        has all eight with code you can run.
      </P>
      <DataTable
        head={["Question", "One-line answer"]}
        rows={[
          ["Shallow vs deep copy?", "Shallow copies one level and shares nested references. Deep copies everything."],
          ["How do you deep copy in modern JS?", "structuredClone(). It handles Date, Map, Set and cycles, but not functions."],
          ["Is spread a deep copy?", "No. Spread is shallow, so nested objects remain shared."],
          ["Why not JSON.parse(JSON.stringify())?", "It drops undefined and functions, stringifies Dates, and breaks on cycles and Map/Set."],
        ]}
      />

      <KnowledgeCheck
        question="You are building an edit form. The user can press Cancel to discard changes. Which approach fits best?"
        options={[
          "Edit the original object directly and keep a reference to it",
          "Make a structuredClone as the draft, and replace it with a fresh clone on Cancel",
          "Spread the object once and mutate nested fields",
          "Store the object in a const",
        ]}
        answer={1}
        explanation="A deep clone gives you a draft you can mutate safely at any depth. Cancel simply throws it away. A single spread would still leak nested edits into the original."
      />

      <KnowledgeCheck
        question="A list of 20,000 rows is in state and the user edits one row. Which update is best?"
        options={[
          "setRows(structuredClone(rows)) then mutate the row",
          "setRows(rows.map(r => r.id === id ? { ...r, ...changes } : r))",
          "rows[index].name = value; setRows(rows)",
          "setRows(JSON.parse(JSON.stringify(rows)))",
        ]}
        answer={1}
        explanation="map with a targeted spread creates one new row and a new array, and every other row keeps its identity. Cloning 20,000 rows is wasteful and makes every row look changed."
      />
    </>
  );
}
