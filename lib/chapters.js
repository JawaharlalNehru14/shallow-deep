// Single source of truth for chapter metadata, used by the sidebar,
// the chapter route, the landing page and prev/next navigation.
export const chapters = [
  {
    slug: "references",
    number: 1,
    title: "Understanding JavaScript References",
    short: "References",
    summary:
      "Primitives are copied by value, objects by reference. Why `b = a` never creates a new object.",
    minutes: 8,
  },
  {
    slug: "shallow-copy",
    number: 2,
    title: "Shallow Copy",
    short: "Shallow copy",
    summary:
      "Spread and Object.assign copy one level. Nested objects stay shared, which is where the bugs come from.",
    minutes: 10,
  },
  {
    slug: "deep-copy",
    number: 3,
    title: "Deep Copy",
    short: "Deep copy",
    summary:
      "structuredClone() duplicates the entire tree. What it can clone, and what makes it throw.",
    minutes: 10,
  },
  {
    slug: "comparison",
    number: 4,
    title: "Shallow Copy vs Deep Copy",
    short: "Comparison",
    summary:
      "A side-by-side comparison, a decision guide, and real frontend use cases.",
    minutes: 7,
  },
  {
    slug: "react",
    number: 5,
    title: "Copying in React State",
    short: "React in practice",
    summary:
      "Why React needs new references, how immutable updates work, and why you rarely need a full deep copy.",
    minutes: 12,
  },
];

export function getChapter(slug) {
  return chapters.find((c) => c.slug === slug);
}

export function getNeighbours(slug) {
  const i = chapters.findIndex((c) => c.slug === slug);
  return {
    prev: i > 0 ? chapters[i - 1] : null,
    next: i >= 0 && i < chapters.length - 1 ? chapters[i + 1] : null,
  };
}
