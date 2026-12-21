import { H2, H3, P, C, UL, Callout, DataTable } from "@/components/Prose";
import CodeBlock from "@/components/CodeBlock";
import Try from "@/components/Try";
import KnowledgeCheck from "@/components/KnowledgeCheck";
import Challenge from "@/components/Challenge";

export default function References() {
  return (
    <>
      <P>
        Every React bug involving "my state changed but nothing re-rendered" or "I edited the copy and the original
        changed too" comes back to one idea: <strong>what a variable actually holds</strong>. This chapter builds that
        mental model, and every code sample here is editable. Change it and press Run.
      </P>

      <H2 id="primitives">Primitive values vs reference values</H2>
      <P>
        JavaScript has two families of values. <strong>Primitives</strong> (<C>string</C>, <C>number</C>,{" "}
        <C>boolean</C>, <C>null</C>, <C>undefined</C>, <C>bigint</C>, <C>symbol</C>) are immutable and are copied by
        value. <strong>Objects</strong> (plain objects, arrays, functions, dates, maps, sets) are stored once, and a
        variable holds a <em>reference</em> to them.
      </P>
      <DataTable
        head={["", "Primitive", "Object / array"]}
        rows={[
          ["Variable holds", "The value itself", "A reference (address) to the value"],
          ["Assignment", "Copies the value", "Copies the reference"],
          ["Mutable?", "No, a new value replaces it", "Yes, in place"],
          ["Compared with ===", "By value", "By reference (same object?)"],
        ]}
      />

      <Try
        title="primitives.js"
        code={`let a = 10;
let b = a;   // b receives a copy of 10
b = 20;

console.log("a:", a);
console.log("b:", b);`}
        hint="Changing b never affects a, because each variable owns its own number."
      />

      <H2 id="references">What is an object reference?</H2>
      <P>
        Think of an object as a document stored somewhere, and a variable as a link to it. Copying the variable copies
        the <em>link</em>, not the document. Two links, one document.
      </P>

      <Try
        title="references.js"
        code={`const user1 = { name: "Asha", score: 10 };
const user2 = user1;      // copies the reference, not the object

user2.score = 99;

console.log("user1:", user1);
console.log("user2:", user2);
console.log("same object?", user1 === user2);`}
        hint="user1 changed even though the code only touched user2. They are two names for the same object."
      />

      <H2 id="no-new-object">Why assignment never creates a new object</H2>
      <P>
        The <C>=</C> operator only ever binds a name to a value. It does not call a hidden "clone" function. That is
        why <C>const b = a</C> is not a copy when <C>a</C> is an object, and why{" "}
        <C>const</C> doesn't protect you: <C>const</C> stops the <em>variable</em> being reassigned, but the object it
        points at can still be mutated.
      </P>

      <Try
        title="const-is-not-immutable.js"
        code={`const profile = { name: "Asha" };

profile.name = "Meera";     // allowed: mutating the object
console.log(profile);

try {
  profile = { name: "Other" };  // not allowed: reassigning the variable
} catch (err) {
  console.log(err.name + ": " + err.message);
}`}
      />

      <H3>Equality compares references</H3>
      <P>
        Two objects with identical contents are still different objects. This is the same check React uses to decide
        whether state or a dependency changed.
      </P>
      <Try
        title="equality.js"
        code={`const a = { x: 1 };
const b = { x: 1 };
const c = a;

console.log("a === b:", a === b);  // same contents, different objects
console.log("a === c:", a === c);  // same object

// Functions and arrays are objects too
console.log("[] === []:", [] === []);`}
      />

      <Callout kind="tip" title="Why React developers care">
        React compares old and new state with <C>Object.is</C>, which behaves like <C>===</C>. If you mutate an object
        and set the <em>same</em> reference back, React sees "no change" and may skip the re-render. You will see this
        in Chapter 5.
      </Callout>

      <H2 id="functions">References and function arguments</H2>
      <P>
        Passing an object into a function passes the reference, so the function can mutate the caller's object. This is
        a common source of surprise with props and helper functions.
      </P>
      <Try
        title="function-args.js"
        code={`function birthday(person) {
  person.age += 1;        // mutates the caller's object
  return person;
}

const asha = { name: "Asha", age: 30 };
const result = birthday(asha);

console.log("asha.age:", asha.age);
console.log("result === asha:", result === asha);`}
      />

      <KnowledgeCheck
        question="What does this log?"
        code={`const a = { count: 1 };
const b = a;
b.count++;
console.log(a.count);`}
        options={["1", "2", "undefined", "It throws because a is const"]}
        answer={1}
        explanation="b and a reference the same object, so incrementing through b is visible through a. const only prevents reassigning the variable."
      />

      <KnowledgeCheck
        question="Which expression is true?"
        options={[
          "{ id: 1 } === { id: 1 }",
          "[1, 2] === [1, 2]",
          "const o = {}; o === o",
          "Both of the first two",
        ]}
        answer={2}
        explanation="Only an object compared with itself has the same reference. Separate literals create separate objects, even with identical contents."
      />

      <Challenge
        title="Break the link"
        prompt={
          <>
            <C>settings2</C> is an alias of <C>settings1</C>. Change one line so that changing the theme of{" "}
            <C>settings2</C> no longer affects <C>settings1</C>, using the spread operator.
          </>
        }
        starter={`const settings1 = { theme: "dark", fontSize: 14 };
const settings2 = settings1; // TODO: make this a copy

settings2.theme = "light";

console.log(settings1.theme);
console.log(settings2.theme);`}
        expected={["dark", "light"]}
        solution={`const settings1 = { theme: "dark", fontSize: 14 };
const settings2 = { ...settings1 };

settings2.theme = "light";

console.log(settings1.theme);
console.log(settings2.theme);`}
      />

      <P>
        That fix works because spread builds a <em>new</em> object. The next chapter explains exactly how far that copy
        goes, and where it stops.
      </P>
    </>
  );
}
