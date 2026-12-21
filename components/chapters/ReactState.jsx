import Link from "next/link";
import { H2, H3, P, C, UL, OL, Callout, DataTable } from "@/components/Prose";
import CodeBlock from "@/components/CodeBlock";
import Try from "@/components/Try";
import KnowledgeCheck from "@/components/KnowledgeCheck";
import Challenge from "@/components/Challenge";
import { SharingDiagram } from "@/components/Diagrams";

export default function ReactState() {
  return (
    <>
      <P>
        Everything from the previous chapters now pays off. React state is a value you must <strong>replace</strong>,
        not edit. Understanding why tells you exactly how much copying you need, which is usually less than you think.
      </P>

      <H2 id="no-mutation">Why you must not mutate state</H2>
      <P>
        When you call <C>setState(next)</C>, React compares <C>next</C> with the current state using{" "}
        <C>Object.is</C>. If they are the same reference it bails out: no re-render, no effects, no updated children.
      </P>
      <CodeBlock
        lang="jsx"
        title="BrokenProfile.jsx"
        marks={{ 7: "bad", 8: "bad" }}
        code={`function BrokenProfile() {
  const [user, setUser] = useState({ name: "Asha", address: { city: "Pune" } });

  function moveCity() {
    // Mutates the existing object, then hands React the SAME reference
    user.address.city = "Austin";
    setUser(user);
  }

  return <button onClick={moveCity}>{user.address.city}</button>;
}`}
      />
      <P>
        The object changed, but React sees <C>user === user</C> and skips the update. The UI stays stale. Even where it
        appears to work (because something else re-rendered), you have broken three things: memoized children, effect
        dependency arrays, and features like undo and Strict Mode's double-render checks, all of which assume old
        state is never altered.
      </P>
      <Try
        title="why-bailout.js"
        code={`// React's change check, in spirit:
function didChange(prev, next) {
  return !Object.is(prev, next);
}

const state = { count: 1 };

state.count = 2;                         // mutate
console.log("mutated:", didChange(state, state));   // same reference

const next = { ...state, count: 3 };     // replace
console.log("replaced:", didChange(state, next));   // new reference`}
        hint="Mutation changes the contents but not the identity, which is the only thing React checks."
      />

      <H2 id="spread-state">Spread with useState</H2>
      <P>
        For a flat object, the shallow copy from Chapter 2 is exactly the right tool. Copy the old state, override what
        changed.
      </P>
      <CodeBlock
        lang="jsx"
        title="FlatForm.jsx"
        marks={{ 5: "good" }}
        code={`const [form, setForm] = useState({ name: "", email: "" });

function handleChange(e) {
  const { name, value } = e.target;
  setForm((prev) => ({ ...prev, [name]: value }));
}`}
      />
      <Callout kind="tip" title="Use the functional form">
        <C>setForm(prev =&gt; ...)</C> reads the latest state even when several updates are batched together.
      </Callout>

      <H2 id="nested">Updating nested objects</H2>
      <P>
        Copy <strong>every level on the path</strong> to the value you are changing. Levels off that path are reused.
      </P>
      <CodeBlock
        lang="jsx"
        title="NestedUpdate.jsx"
        code={`setEmployee((prev) => ({
  ...prev,                       // new root
  address: {
    ...prev.address,             // new address
    city: "Austin",              // changed value
  },
}));`}
      />

      <SharingDiagram />
      <P>
        This is <strong>structural sharing</strong>. The root and address are new, so React sees them as changed. Skills
        keeps its old reference, so a memoized <C>SkillsList</C> does not re-render.
      </P>

      <H2 id="arrays">Updating arrays inside objects</H2>
      <P>
        Avoid mutating methods (<C>push</C>, <C>splice</C>, <C>sort</C>, <C>reverse</C>, index assignment). Use methods
        that return new arrays, and put the new array into a new parent.
      </P>
      <DataTable
        head={["Goal", "Mutates (avoid)", "Immutable"]}
        rows={[
          ["Add", "arr.push(x)", "[...arr, x]"],
          ["Remove", "arr.splice(i, 1)", "arr.filter((_, idx) => idx !== i)"],
          ["Replace", "arr[i] = x", "arr.map((v, idx) => (idx === i ? x : v))"],
          ["Sort", "arr.sort()", "[...arr].sort() or arr.toSorted()"],
        ]}
      />
      <CodeBlock
        lang="jsx"
        title="SkillsUpdate.jsx"
        code={`function addSkill(skill) {
  setEmployee((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
}

function removeSkill(skill) {
  setEmployee((prev) => ({
    ...prev,
    skills: prev.skills.filter((s) => s !== skill),
  }));
}`}
      />
      <P>Run the same logic on plain data, no React needed:</P>
      <Try
        title="immutable-update.js"
        minLines={20}
        code={`const state = {
  name: "Asha",
  address: { city: "Pune", state: "MH" },
  skills: ["React", "Next.js"],
};

const setCity = (prev, city) => ({ ...prev, address: { ...prev.address, city } });
const addSkill = (prev, skill) => ({ ...prev, skills: [...prev.skills, skill] });

const next = setCity(state, "Austin");
console.log("state.address.city:", state.address.city);
console.log("next.address.city: ", next.address.city);
console.log("root is new:       ", next !== state);
console.log("address is new:    ", next.address !== state.address);
console.log("skills reused:     ", next.skills === state.skills);

const next2 = addSkill(next, "Node.js");
console.log("address reused:    ", next2.address === next.address);
console.log("original skills:   ", state.skills);`}
      />

      <H2 id="structured-clone">When structuredClone() is useful</H2>
      <P>
        Immutable updates are for the live state. A deep clone shines when you need a separate, freely editable copy:
      </P>
      <UL>
        <li>
          <strong>Form drafts.</strong> Clone saved data into a draft, edit it, and either save it or discard it.
        </li>
        <li>
          <strong>Snapshots.</strong> Keep a frozen copy for undo or "compare with original".
        </li>
        <li>
          <strong>Deeply nested trees</strong> where hand-written spreads would be error-prone.
        </li>
      </UL>
      <CodeBlock
        lang="jsx"
        title="EditDraft.jsx"
        code={`const [saved, setSaved] = useState(initialEmployee);
const [draft, setDraft] = useState(() => structuredClone(initialEmployee));

function save()   { setSaved(structuredClone(draft)); }
function cancel() { setDraft(structuredClone(saved)); }`}
      />
      <Callout kind="warn" title="Remember the limits">
        State that holds functions, class instances or DOM nodes cannot go through <C>structuredClone</C>. Keep those
        out of the data you clone, or use immutable updates instead.
      </Callout>

      <H2 id="why-not-deep">Why not deep copy everything?</H2>
      <P>
        It is tempting to write <C>setState(structuredClone(state))</C> and then mutate freely. React developers
        rarely do this, for good reasons:
      </P>
      <OL>
        <li>
          <strong>Performance.</strong> Cost grows with the whole state tree, even if one field changed.
        </li>
        <li>
          <strong>Lost identity.</strong> Every nested object gets a new reference, so <C>React.memo</C>,{" "}
          <C>useMemo</C> and <C>useEffect</C> dependencies all see "everything changed" and redo work.
        </li>
        <li>
          <strong>Unsupported data.</strong> It throws on functions and strips class instances.
        </li>
        <li>
          <strong>Intent.</strong> A targeted update documents exactly what changed.
        </li>
      </OL>
      <Callout kind="note" title="If nested spreads get painful">
        Deeply nested state is a hint to flatten it, split it across several <C>useState</C> calls, or use a{" "}
        <C>useReducer</C>. Libraries like Immer let you write "mutating" code that produces immutable updates
        underneath.
      </Callout>

      <KnowledgeCheck
        question="Which update correctly changes city without mutating state?"
        options={[
          "setUser((p) => { p.address.city = 'Austin'; return p; })",
          "setUser({ ...user, address: { city: 'Austin' } })",
          "setUser((p) => ({ ...p, address: { ...p.address, city: 'Austin' } }))",
          "setUser({ ...user }); user.address.city = 'Austin'",
        ]}
        answer={2}
        explanation="The correct answer creates a new root and a new address object, copying the other address fields forward. The version that writes address: { city: 'Austin' } avoids mutation too, but drops the other address fields (state, country) by replacing the whole object."
      />

      <KnowledgeCheck
        question="Why does React.memo(SkillsList) keep working with immutable updates but not after structuredClone(state)?"
        options={[
          "structuredClone is asynchronous",
          "Immutable updates keep the skills array's reference, structuredClone replaces it",
          "React.memo does not work with objects",
          "structuredClone freezes the data",
        ]}
        answer={1}
        explanation="React.memo compares props by reference. An immutable update to address leaves skills untouched, so the prop is identical. A deep clone creates a new skills array every time."
      />

      <Challenge
        title="Write an immutable reducer"
        prompt={
          <>
            Implement <C>addSkill</C> so it returns a <em>new</em> state with the skill appended, without mutating the
            input. The logs check both the result and that the original is untouched.
          </>
        }
        starter={`function addSkill(state, skill) {
  // TODO: return a new object, do not mutate state
  return state;
}

const before = { name: "Asha", skills: ["React"] };
const after = addSkill(before, "Next.js");

console.log(after.skills);
console.log(before.skills);
console.log(after !== before);`}
        expected={['[ \'React\', \'Next.js\' ]', "[ 'React' ]", "true"]}
        solution={`function addSkill(state, skill) {
  return { ...state, skills: [...state.skills, skill] };
}

const before = { name: "Asha", skills: ["React"] };
const after = addSkill(before, "Next.js");

console.log(after.skills);
console.log(before.skills);
console.log(after !== before);`}
      />

      <Callout kind="tip" title="Now try it for real">
        Open the{" "}
        <Link href="/project" className="text-accent underline-offset-2 hover:underline">Employee Profile Editor</Link>{" "}
        and switch between the three strategies to watch these ideas play out.
      </Callout>
    </>
  );
}
