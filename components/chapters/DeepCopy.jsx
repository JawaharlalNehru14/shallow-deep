import { H2, H3, P, C, UL, Callout, DataTable } from "@/components/Prose";
import Try from "@/components/Try";
import KnowledgeCheck from "@/components/KnowledgeCheck";
import Challenge from "@/components/Challenge";
import { CopyDiagram } from "@/components/Diagrams";

export default function DeepCopy() {
  return (
    <>
      <P>
        A <strong>deep copy</strong> duplicates the object and everything reachable from it. Nothing is shared with
        the original, so you can mutate the copy at any depth without side effects.
      </P>

      <CopyDiagram mode="deep" />
      <P>
        Compare this with the shallow diagram. Now there are two address objects, so the same button only changes
        the copy.
      </P>

      <H2 id="structured-clone">structuredClone()</H2>
      <P>
        <C>structuredClone(value)</C> is built into modern browsers (Chrome 98+, Safari 15.4+, Firefox 94+) and Node
        17+. It needs no library, and it replaces the old <C>JSON.parse(JSON.stringify(x))</C> trick.
      </P>
      <Try
        title="structured-clone.js"
        minLines={14}
        code={`const original = {
  name: "Asha",
  address: { city: "Pune", state: "MH" },
  skills: ["React", "Next.js"],
};

const clone = structuredClone(original);

console.log("address shared?", clone.address === original.address);
console.log("skills shared? ", clone.skills === original.skills);

clone.address.city = "Austin";
clone.skills.push("Node.js");

console.log("original:", original);
console.log("clone:   ", clone);`}
        hint="Both nested objects were mutated on the clone, and the original is untouched."
      />

      <H3>Shallow vs deep at a glance</H3>
      <Try
        title="compare.js"
        code={`const original = { profile: { city: "Pune" } };

const shallow = { ...original };
const deep = structuredClone(original);

shallow.profile.city = "Shallow edit";
console.log("after shallow edit:", original.profile.city);

original.profile.city = "Pune"; // restore
deep.profile.city = "Deep edit";
console.log("after deep edit:   ", original.profile.city);`}
      />

      <H2 id="supported">What it can copy</H2>
      <P>
        Beyond plain objects and arrays, <C>structuredClone</C> understands a good range of built-in types and even
        circular references, which <C>JSON.stringify</C> cannot handle.
      </P>
      <Try
        title="supported-types.js"
        minLines={14}
        code={`const data = {
  createdAt: new Date("2026-01-15T10:00:00Z"),
  tags: new Set(["react", "js"]),
  scores: new Map([["math", 92]]),
  matrix: [[1, 2], [3, 4]],
};
data.self = data; // circular reference

const clone = structuredClone(data);

console.log("Date preserved:    ", clone.createdAt instanceof Date);
console.log("Set preserved:     ", clone.tags instanceof Set);
console.log("Map preserved:     ", clone.scores instanceof Map);
console.log("circular preserved:", clone.self === clone);`}
      />

      <H2 id="limitations">Limitations</H2>
      <DataTable
        head={["Input", "What happens"]}
        rows={[
          ["Functions", "Throws DataCloneError"],
          ["Symbols as values", "Throws DataCloneError"],
          ["DOM nodes", "Throws DataCloneError"],
          ["Class instances", "Cloned as plain objects: prototype and methods are lost"],
          ["Getters / setters", "Read once, copied as plain data properties"],
          ["Symbol keys", "Ignored"],
          ["Property descriptors", "Not preserved (everything becomes writable and enumerable)"],
        ]}
      />
      <Try
        title="limitations.js"
        minLines={20}
        code={`// 1. Functions throw
try {
  structuredClone({ id: 1, onSave() {} });
} catch (err) {
  console.log(err.name + ": " + err.message);
}

// 2. Class instances lose their prototype
class Employee {
  constructor(name) { this.name = name; }
  greet() { return "Hi, " + this.name; }
}
const clone = structuredClone(new Employee("Asha"));
console.log("clone.name:", clone.name);
console.log("instanceof Employee:", clone instanceof Employee);
console.log("typeof clone.greet:", typeof clone.greet);`}
        hint="This matters for React: props containing callbacks or class-based models cannot be cloned."
      />

      <Callout kind="warn" title="Why not JSON.parse(JSON.stringify())?">
        It silently corrupts data: <C>Date</C> becomes a string, <C>undefined</C> and functions are dropped,{" "}
        <C>NaN</C> becomes <C>null</C>, and <C>Map</C>/<C>Set</C> become empty objects. Run it below and compare.
      </Callout>
      <Try
        title="json-trick.js"
        minLines={14}
        code={`const original = {
  name: "Asha",
  joined: new Date("2026-01-15T10:00:00Z"),
  manager: undefined,
  skills: new Set(["React"]),
  score: NaN,
};

const viaJson = JSON.parse(JSON.stringify(original));
console.log("JSON:           ", viaJson);
console.log("joined is Date? ", viaJson.joined instanceof Date);

const viaClone = structuredClone(original);
console.log("structuredClone:", viaClone);
console.log("joined is Date? ", viaClone.joined instanceof Date);`}
      />

      <H2 id="cost">Deep copying has a cost</H2>
      <P>
        A deep copy walks every nested value, so its cost grows with the size of the data. For a form with ten fields,
        that is nothing. For a list of 50,000 rows cloned on every keystroke, it is a real problem. It also creates a
        new reference for <em>every</em> nested object, which defeats memoization (more on this in Chapter 5).
      </P>

      <KnowledgeCheck
        question="What happens here?"
        code={`structuredClone({ name: "Asha", greet() { return "hi"; } });`}
        options={[
          "Returns a clone without greet",
          "Returns a clone with greet as undefined",
          "Throws a DataCloneError",
          "Returns a clone with greet copied",
        ]}
        answer={2}
        explanation="Functions are not cloneable by the structured clone algorithm, so the call throws instead of silently dropping the property."
      />

      <KnowledgeCheck
        question="After structuredClone(employee), what does clone instanceof Employee return if employee was created with new Employee()?"
        options={["true", "false", "It throws", "undefined"]}
        answer={1}
        explanation="The clone is a plain object. The prototype chain is not preserved, so methods defined on the class are gone."
      />

      <Challenge
        title="Deep copy, then edit"
        prompt={
          <>
            Create <C>draft</C> as a deep copy of <C>saved</C>, then change the draft's city and add a skill. The saved
            data must stay unchanged.
          </>
        }
        starter={`const saved = {
  address: { city: "Pune" },
  skills: ["React"],
};

const draft = saved; // TODO: deep copy

draft.address.city = "Austin";
draft.skills.push("Node.js");

console.log(saved.address.city, saved.skills.length);
console.log(draft.address.city, draft.skills.length);`}
        expected={["Pune 1", "Austin 2"]}
        solution={`const saved = {
  address: { city: "Pune" },
  skills: ["React"],
};

const draft = structuredClone(saved);

draft.address.city = "Austin";
draft.skills.push("Node.js");

console.log(saved.address.city, saved.skills.length);
console.log(draft.address.city, draft.skills.length);`}
      />
    </>
  );
}
