import { H2, H3, P, C, UL, Callout, DataTable } from "@/components/Prose";
import CodeBlock from "@/components/CodeBlock";
import Try from "@/components/Try";
import KnowledgeCheck from "@/components/KnowledgeCheck";
import Challenge from "@/components/Challenge";
import { CopyDiagram } from "@/components/Diagrams";

export default function ShallowCopy() {
  return (
    <>
      <P>
        A <strong>shallow copy</strong> creates a new top-level object and copies each property over, but copies
        nested objects and arrays by <em>reference</em>. One level is new. Everything below is shared.
      </P>

      <CopyDiagram mode="shallow" />
      <P>
        Use the buttons above. Changing <C>copy.name</C> is isolated, but changing <C>copy.address.city</C> changes
        both, because there is only one address object.
      </P>

      <H2 id="spread">The spread operator</H2>
      <P>
        <C>{"{ ...obj }"}</C> is the most common way to shallow copy an object, and <C>[...arr]</C> does the same for
        arrays. Later properties overwrite earlier ones, which is what makes it handy for updates.
      </P>
      <Try
        title="spread.js"
        code={`const employee = { name: "Asha", role: "Engineer", experience: 3 };

const copy = { ...employee };
copy.name = "Meera";

console.log("employee:", employee);
console.log("copy:    ", copy);

// Spread + override in one step: a typical "update"
const promoted = { ...employee, role: "Senior Engineer" };
console.log("promoted:", promoted);`}
        hint="Top-level properties are independent after spreading."
      />

      <H2 id="object-assign">Object.assign()</H2>
      <P>
        <C>Object.assign(target, ...sources)</C> copies enumerable own properties onto <C>target</C> and{" "}
        <strong>returns that same target</strong>. It is also shallow. Pass an empty object as the first argument to
        avoid mutating one of your inputs.
      </P>
      <Try
        title="object-assign.js"
        code={`const defaults = { theme: "dark", layout: { sidebar: true } };
const overrides = { theme: "light" };

const settings = Object.assign({}, defaults, overrides);
console.log(settings);

// Danger: the first argument is mutated
const target = { a: 1 };
const result = Object.assign(target, { b: 2 });
console.log("target mutated:", target);
console.log("result === target:", result === target);`}
      />

      <H3>Spread vs Object.assign</H3>
      <DataTable
        head={["", "Spread { ...a }", "Object.assign({}, a)"]}
        rows={[
          ["Copy depth", "Shallow", "Shallow"],
          ["Mutates an argument?", "No", "Yes, the first argument"],
          ["Triggers setters on target", "No (defines properties)", "Yes (assigns)"],
          ["Typical use in React", "Everywhere", "Rare in modern code"],
        ]}
      />

      <H2 id="nested-problem">The nested object problem</H2>
      <P>
        Here is the bug in its natural habitat. The copy looks independent, you edit a nested value, and the
        original silently changes.
      </P>
      <Try
        title="nested-problem.js"
        minLines={16}
        code={`const original = {
  name: "Asha",
  address: { city: "Pune", state: "MH" },
  skills: ["React", "Next.js"],
};

const copy = { ...original };

console.log("address shared?", copy.address === original.address);
console.log("skills shared? ", copy.skills === original.skills);

console.log("--- before ---");
console.log("original.address.city:", original.address.city);
console.log("original.skills:", original.skills);

copy.name = "Meera";            // safe: top level
copy.address.city = "Austin";   // mutates the SHARED address
copy.skills.push("Node.js");    // mutates the SHARED array

console.log("--- after ---");
console.log("original.name:", original.name);
console.log("original.address.city:", original.address.city);
console.log("original.skills:", original.skills);`}
        hint="name stayed 'Asha', but city and skills changed on the original."
      />

      <Callout kind="warn" title="Arrays have the same shape of problem">
        <C>[...arr]</C>, <C>arr.slice()</C>, <C>Array.from(arr)</C> and <C>arr.concat()</C> are all shallow. If the items
        are objects, the new array contains the same objects.
      </Callout>
      <Try
        title="array-copy.js"
        code={`const team = [{ name: "Asha" }, { name: "Ravi" }];
const copy = [...team];

copy.push({ name: "Meera" });     // safe: only copy gets a new item
console.log("team length:", team.length);

copy[0].name = "Changed";         // shared item object
console.log("team[0].name:", team[0].name);`}
      />

      <H2 id="when-ok">When is a shallow copy enough?</H2>
      <UL>
        <li>The object is flat (only primitives), such as <C>{"{ name, age, active }"}</C>.</li>
        <li>You will only change top-level properties of the copy.</li>
        <li>
          You replace nested values <em>immutably</em> rather than mutating them. This is the React pattern from
          Chapter 5.
        </li>
      </UL>

      <KnowledgeCheck
        question="What does this log?"
        code={`const a = { user: { name: "Asha" }, active: true };
const b = { ...a };
b.active = false;
b.user.name = "Meera";
console.log(a.active, a.user.name);`}
        options={['true "Asha"', 'false "Meera"', 'true "Meera"', 'false "Asha"']}
        answer={2}
        explanation="active is a primitive on the copy, so it is independent. user is a nested object shared by both, so the name change is visible through a."
      />

      <KnowledgeCheck
        question="Which of these is NOT a shallow copy?"
        options={["{ ...obj }", "Object.assign({}, obj)", "structuredClone(obj)", "arr.slice()"]}
        answer={2}
        explanation="structuredClone() recursively copies nested values. The other three copy one level only."
      />

      <Challenge
        title="Fix the nested bug without a deep copy"
        prompt={
          <>
            The change to <C>city</C> leaks into <C>original</C>. Make the copy correct by also creating a{" "}
            <em>new</em> <C>address</C> object during the copy. Do not use <C>structuredClone</C>.
          </>
        }
        starter={`const original = { name: "Asha", address: { city: "Pune" } };

const copy = { ...original };
copy.address.city = "Austin";

console.log(original.address.city);
console.log(copy.address.city);`}
        expected={["Pune", "Austin"]}
        solution={`const original = { name: "Asha", address: { city: "Pune" } };

const copy = { ...original, address: { ...original.address } };
copy.address.city = "Austin";

console.log(original.address.city);
console.log(copy.address.city);`}
      />

      <P>
        Copying each nested level by hand works, but gets tedious fast. That is what a deep copy is for.
      </P>
    </>
  );
}
