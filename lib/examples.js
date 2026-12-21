// Playground examples. Every snippet is real code that runs in the sandbox;
// nothing here is pre-computed output.

export const playgroundExamples = [
  {
    id: "assignment",
    group: "References",
    title: "Assignment shares a reference",
    description: "`const alias = original` does not create a new object. Both names point at the same one.",
    code: `// Objects are assigned by reference.
const original = { name: "Asha", address: { city: "Pune" } };
const alias = original; // NOT a copy: one object, two names

alias.name = "Meera";

console.log("original.name:", original.name);
console.log("alias === original:", alias === original);

// A real copy is a different object
const copy = { ...original };
console.log("copy === original:", copy === original);
`,
  },
  {
    id: "primitives",
    group: "References",
    title: "Primitives vs objects",
    description: "Primitives are copied by value. Objects are copied by reference, and compared by reference too.",
    code: `// Primitives: copied by value
let a = 10;
let b = a;
b = 20;
console.log("a:", a, "b:", b);

// Objects: the variable holds a reference
const user1 = { score: 10 };
const user2 = user1;
user2.score = 20;
console.log("user1.score:", user1.score);
console.log("user1 === user2:", user1 === user2);

// Equality compares references, not contents
console.log("{ x: 1 } === { x: 1 }:", { x: 1 } === { x: 1 });
`,
  },
  {
    id: "spread",
    group: "Shallow copy",
    title: "Spread operator",
    description: "Spread creates a new top-level object. Changing its own properties is safe.",
    code: `const employee = { name: "Asha", role: "Engineer", experience: 3 };
const copy = { ...employee };

copy.name = "Meera";
copy.experience = 4;

console.log("employee:", employee);
console.log("copy:    ", copy);
console.log("copy === employee:", copy === employee);
`,
  },
  {
    id: "nested-problem",
    group: "Shallow copy",
    title: "The nested object problem",
    description: "Top-level changes are isolated, but nested objects and arrays are still shared.",
    code: `const original = {
  name: "Asha",
  address: { city: "Pune", state: "MH" },
  skills: ["React", "Next.js"],
};

const copy = { ...original };

console.log("address shared?", copy.address === original.address);
console.log("skills shared? ", copy.skills === original.skills);

copy.name = "Meera";           // top level: safe
copy.address.city = "Austin";  // nested: mutates the shared object
copy.skills.push("Node.js");   // nested array: shared too

console.log("original.name:", original.name);
console.log("original.address.city:", original.address.city);
console.log("original.skills:", original.skills);
`,
  },
  {
    id: "object-assign",
    group: "Shallow copy",
    title: "Object.assign()",
    description: "Another shallow copy. Remember that it mutates its first argument.",
    code: `const defaults = { theme: "dark", layout: { sidebar: true } };
const overrides = { theme: "light" };

const settings = Object.assign({}, defaults, overrides);
console.log(settings);
console.log("layout shared?", settings.layout === defaults.layout);

// Object.assign(target, ...) mutates the FIRST argument
const target = { a: 1 };
const result = Object.assign(target, { b: 2 });
console.log("result === target:", result === target);
console.log("target:", target);
`,
  },
  {
    id: "arrays",
    group: "Shallow copy",
    title: "Copying arrays",
    description: "Spread, slice() and Array.from() are all shallow. Object items remain shared.",
    code: `const skills = ["React", "CSS", { level: "advanced" }];

const a = [...skills];
const b = skills.slice();
const c = Array.from(skills);
console.log("all new arrays:", a !== skills, b !== skills, c !== skills);

a[0] = "Vue";
console.log("skills[0]:", skills[0]);            // unchanged

a[2].level = "expert";
console.log("skills[2].level:", skills[2].level); // changed!
`,
  },
  {
    id: "structured-clone",
    group: "Deep copy",
    title: "structuredClone() basics",
    description: "A deep copy: nothing is shared with the original.",
    code: `const original = {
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
console.log("clone:   ", clone);
`,
  },
  {
    id: "clone-types",
    group: "Deep copy",
    title: "What structuredClone() handles",
    description: "Dates, Maps, Sets and even circular references are cloned correctly.",
    code: `const data = {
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
console.log("circular preserved:", clone.self === clone);
console.log("new Date object:   ", clone.createdAt !== data.createdAt);
`,
  },
  {
    id: "clone-limits",
    group: "Deep copy",
    title: "structuredClone() limitations",
    description: "Functions throw, and class instances lose their prototype.",
    code: `// 1. Functions cannot be cloned
try {
  structuredClone({ id: 1, onSave() {} });
} catch (err) {
  console.log(err.name + ": " + err.message);
}

// 2. Class instances become plain objects
class Employee {
  constructor(name) { this.name = name; }
  greet() { return "Hi, " + this.name; }
}
const emp = new Employee("Asha");
const clone = structuredClone(emp);
console.log("clone.name:", clone.name);
console.log("clone instanceof Employee:", clone instanceof Employee);
console.log("typeof clone.greet:", typeof clone.greet);

// 3. Symbols are not cloneable
try {
  structuredClone({ id: Symbol("id") });
} catch (err) {
  console.log(err.name + ": " + err.message);
}
`,
  },
  {
    id: "json-trick",
    group: "Deep copy",
    title: "The JSON.parse(JSON.stringify()) trick",
    description: "The old deep-copy trick silently corrupts data. Compare with structuredClone().",
    code: `const original = {
  name: "Asha",
  joined: new Date("2026-01-15T10:00:00Z"),
  manager: undefined,
  skills: new Set(["React"]),
  score: NaN,
};

const viaJson = JSON.parse(JSON.stringify(original));
console.log("JSON copy:        ", viaJson);
console.log("joined is a Date? ", viaJson.joined instanceof Date);

const viaClone = structuredClone(original);
console.log("structuredClone:  ", viaClone);
console.log("joined is a Date? ", viaClone.joined instanceof Date);
`,
  },
  {
    id: "immutable-update",
    group: "React",
    title: "Immutable updates (structural sharing)",
    description: "The pattern React state relies on: new objects along the changed path, everything else reused.",
    code: `const state = {
  name: "Asha",
  address: { city: "Pune", state: "MH" },
  skills: ["React", "Next.js"],
};

function setCity(prev, city) {
  return { ...prev, address: { ...prev.address, city } };
}
function addSkill(prev, skill) {
  return { ...prev, skills: [...prev.skills, skill] };
}

const next = setCity(state, "Austin");
console.log("state.address.city:", state.address.city);
console.log("next.address.city: ", next.address.city);
console.log("next !== state:", next !== state);
console.log("next.address !== state.address:", next.address !== state.address);
console.log("next.skills === state.skills (reused):", next.skills === state.skills);

const next2 = addSkill(next, "Node.js");
console.log("next2.address === next.address (reused):", next2.address === next.address);
`,
  },
  {
    id: "scratch",
    group: "Scratchpad",
    title: "Blank scratchpad",
    description: "Experiment freely. Output appears in the console on the right.",
    code: `// Your scratchpad. Change anything and press Run.
const original = { name: "Asha", address: { city: "Pune" } };
const copy = { ...original };

copy.address.city = "Austin";

console.log(original.address.city);
`,
  },
];
