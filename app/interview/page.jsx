import InterviewCard from "@/components/InterviewCard";
import Try from "@/components/Try";
import CodeBlock from "@/components/CodeBlock";
import { C } from "@/components/Prose";

export const metadata = {
  title: "Interview questions",
  description: "Eight frontend interview questions on shallow copy, deep copy and React state, with short answers and runnable code.",
};

export default function InterviewPage() {
  return (
    <div className="mx-auto w-full max-w-[46rem] px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <header className="mb-10 border-b border-border pb-8">
        <div className="eyebrow mb-2 !text-accent">Prepare</div>
        <h1 className="text-[30px] font-semibold tracking-tight">Interview questions</h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Eight questions that come up constantly in React interviews. Try answering out loud first, then reveal the
          short answer. Every example is runnable, so you can change it and check your understanding.
        </p>
      </header>

      <div className="space-y-3">
        <InterviewCard
          number={1}
          question="What is a shallow copy?"
          answer="A copy that duplicates only the top-level object. Nested objects and arrays are copied by reference, so the copy and the original share them."
        >
          <Try
            title="q1.js"
            code={`const a = { name: "Asha", address: { city: "Pune" } };
const b = { ...a };

console.log(b === a);                  // different top-level object
console.log(b.address === a.address);  // same nested object`}
          />
        </InterviewCard>

        <InterviewCard
          number={2}
          question="What is a deep copy?"
          answer="A copy where every nested object and array is duplicated too. Nothing is shared, so you can change the copy at any depth without touching the original."
        >
          <Try
            title="q2.js"
            code={`const a = { name: "Asha", address: { city: "Pune" } };
const b = structuredClone(a);

console.log(b.address === a.address); // false: independent
b.address.city = "Austin";
console.log(a.address.city);          // still Pune`}
          />
        </InterviewCard>

        <InterviewCard
          number={3}
          question="What is the difference between shallow and deep copy?"
          answer="Depth. Shallow copies one level and shares everything below. Deep copies every level. Shallow is cheap and keeps references, deep is heavier but fully isolated."
        >
          <Try
            title="q3.js"
            code={`const original = { user: { name: "Asha" } };

const shallow = { ...original };
const deep = structuredClone(original);

shallow.user.name = "Changed by shallow";
console.log(original.user.name);

original.user.name = "Asha";
deep.user.name = "Changed by deep";
console.log(original.user.name);`}
          />
        </InterviewCard>

        <InterviewCard
          number={4}
          question="What is the spread operator?"
          answer="The ... syntax expands an iterable or object into individual elements or properties. For copying, { ...obj } and [...arr] make a shallow copy, and later properties override earlier ones."
        >
          <Try
            title="q4.js"
            code={`const base = { theme: "dark", fontSize: 14 };
const user = { ...base, fontSize: 16 };   // override one property
console.log(user);

const list = [1, 2];
const more = [...list, 3];                 // new array
console.log(more, list);`}
          />
        </InterviewCard>

        <InterviewCard
          number={5}
          question="What is structuredClone()?"
          answer="A built-in function that deep copies a value using the structured clone algorithm. It supports Date, Map, Set, typed arrays and circular references, but throws on functions and drops class prototypes."
        >
          <Try
            title="q5.js"
            code={`const copy = structuredClone({ at: new Date(0), tags: new Set(["a"]) });
console.log(copy.at instanceof Date, copy.tags instanceof Set);

try {
  structuredClone({ fn() {} });
} catch (e) {
  console.log(e.name);
}`}
          />
        </InterviewCard>

        <InterviewCard
          number={6}
          question="How do you update a nested object in React state?"
          answer="Copy every level along the path with spread and change the leaf. Never mutate. Always pass a new object to the setter, ideally using the functional form."
        >
          <CodeBlock
            lang="jsx"
            title="update-nested.jsx"
            code={`setUser((prev) => ({
  ...prev,
  address: { ...prev.address, city: "Austin" },
}));`}
          />
        </InterviewCard>

        <InterviewCard
          number={7}
          question="Why should we avoid mutating React state?"
          answer="React detects changes by comparing references. A mutation keeps the same reference, so React may skip the re-render, and memoization, effect dependencies and Strict Mode checks all assume previous state never changes."
        >
          <Try
            title="q7.js"
            code={`const state = { count: 0 };

state.count++;                       // mutation: same reference
console.log(Object.is(state, state)); // true -> React sees "no change"

const next = { ...state, count: 2 }; // new object
console.log(Object.is(state, next));  // false -> React re-renders`}
          />
        </InterviewCard>

        <InterviewCard
          number={8}
          question="Do we always need a deep copy in React?"
          answer="No. Immutable updates copy only the path that changed and reuse everything else. That is cheaper and keeps unchanged references stable for React.memo and hooks. Use structuredClone for things like form drafts or snapshots."
        >
          <Try
            title="q8.js"
            code={`const state = { address: { city: "Pune" }, skills: ["React"] };

const immutable = { ...state, address: { ...state.address, city: "Austin" } };
const deep = structuredClone(state);

console.log("immutable keeps skills:", immutable.skills === state.skills);
console.log("deep keeps skills:     ", deep.skills === state.skills);`}
          />
          <p className="mt-1 text-[13px] leading-6 text-subtle">
            Bonus follow-up: <C>React.memo</C> on a skills list keeps working with the first approach and re-renders every
            time with the second.
          </p>
        </InterviewCard>
      </div>
    </div>
  );
}
