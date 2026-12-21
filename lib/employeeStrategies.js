// The three ways the Employee Profile Editor can copy and update its data.
// These are real implementations. The editor runs whichever one is selected,
// so the "bug" in the shallow strategy is genuine mutation, not a simulation.
//
// An `op` describes one edit:
//   { type: "field",   key: "name" | "email" | "phone" | "experience", value }
//   { type: "address", key: "city" | "state" | "country", value }
//   { type: "addSkill", skill }
//   { type: "removeSkill", skill }

export function makeEmployee() {
  return {
    name: "Jawaharlal Nehru",
    email: "jawahar@example.com",
    phone: "+91 9025655840",
    address: { city: "Pune", state: "Maharashtra", country: "India" },
    skills: ["React", "Next.js", "Tailwind CSS"],
    experience: 3,
  };
}

// ---- 1. Shallow copy: spread once, then mutate nested values (the bug) ----
const shallow = {
  id: "shallow",
  label: "Shallow copy",
  tag: "Has a bug",
  summary:
    "The draft is { ...saved }, and edits mutate it. The top level is safe, but address and skills are shared with the original, so editing them changes the original too.",
  tryThis:
    "Change the city or add a skill, then look at the Original panel. Then change only the name and notice that one is safe.",
  snippet: `// create the draft
const draft = { ...saved };

// apply an edit (mutates nested objects)
draft.address.city = "Austin";   // changes saved.address.city too
draft.skills.push("Node.js");    // changes saved.skills too
setDraft({ ...draft });`,
  createDraft: (saved) => ({ ...saved }),
  commit: (draft) => ({ ...draft }),
  apply(draft, op) {
    switch (op.type) {
      case "field":
        draft[op.key] = op.value;
        break;
      case "address":
        draft.address[op.key] = op.value; // mutates the shared object
        break;
      case "addSkill":
        draft.skills.push(op.skill); // mutates the shared array
        break;
      case "removeSkill": {
        const i = draft.skills.indexOf(op.skill);
        if (i !== -1) draft.skills.splice(i, 1); // mutates the shared array
        break;
      }
      default:
        break;
    }
    return { ...draft }; // new top-level object so React re-renders
  },
};

// ---- 2. Deep copy: structuredClone the draft, then mutate freely ----
const deep = {
  id: "deep",
  label: "Deep copy",
  tag: "Correct, heavier",
  summary:
    "The draft is structuredClone(saved). Every edit clones the whole draft first, then mutates the clone. Always correct, but every nested object gets a new reference on every edit.",
  tryThis:
    "Edit anything and confirm the original never changes. Then check the reference table: even untouched parts such as skills get a new reference after each edit.",
  snippet: `// create the draft
const draft = structuredClone(saved);

// apply an edit
const next = structuredClone(draft);
next.address.city = "Austin";
setDraft(next);`,
  createDraft: (saved) => structuredClone(saved),
  commit: (draft) => structuredClone(draft),
  apply(draft, op) {
    const next = structuredClone(draft);
    switch (op.type) {
      case "field":
        next[op.key] = op.value;
        break;
      case "address":
        next.address[op.key] = op.value;
        break;
      case "addSkill":
        next.skills.push(op.skill);
        break;
      case "removeSkill":
        next.skills = next.skills.filter((s) => s !== op.skill);
        break;
      default:
        break;
    }
    return next;
  },
};

// ---- 3. Immutable update: copy only the path that changes (the React way) ----
const immutable = {
  id: "immutable",
  label: "Immutable update",
  tag: "Recommended",
  summary:
    "Nothing is ever mutated. Each edit builds new objects only along the path that changed, and reuses everything else. This is the pattern React expects.",
  tryThis:
    "Change the city and check the reference table: address is new but skills keeps its reference. Then add a skill and see the opposite.",
  snippet: `// create the draft: no copy needed, state is never mutated
const draft = saved;

// apply an edit
setDraft((prev) => ({
  ...prev,
  address: { ...prev.address, city: "Austin" },
}));

setDraft((prev) => ({ ...prev, skills: [...prev.skills, "Node.js"] }));`,
  createDraft: (saved) => saved,
  commit: (draft) => draft,
  apply(draft, op) {
    switch (op.type) {
      case "field":
        return { ...draft, [op.key]: op.value };
      case "address":
        return { ...draft, address: { ...draft.address, [op.key]: op.value } };
      case "addSkill":
        return { ...draft, skills: [...draft.skills, op.skill] };
      case "removeSkill":
        return { ...draft, skills: draft.skills.filter((s) => s !== op.skill) };
      default:
        return draft;
    }
  },
};

export const strategies = [shallow, deep, immutable];

export function getStrategy(id) {
  return strategies.find((s) => s.id === id) || immutable;
}

export function snapshot(employee) {
  return JSON.stringify(employee, null, 2);
}

// Lines present in `lines` that are not present in `against` (multiset-aware).
export function changedLines(lines, against) {
  const pool = new Map();
  against.forEach((l) => pool.set(l, (pool.get(l) || 0) + 1));
  return lines.map((l) => {
    const n = pool.get(l) || 0;
    if (n > 0) {
      pool.set(l, n - 1);
      return false;
    }
    return true;
  });
}
