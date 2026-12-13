export const chapterById = {
  person: { id: "person", number: 1, name: "The Person" },
  foundations: { id: "foundations", number: 2, name: "The Foundations" },
  work: { id: "work", number: 3, name: "The Work" },
  contributions: { id: "contributions", number: 4, name: "The Contributions" },
  "problem-solver": { id: "problem-solver", number: 5, name: "The Problem Solver" },
  ending: { id: "ending", number: 6, name: "The Ending" },
} as const;

export type ChapterId = keyof typeof chapterById;
export const chapters = Object.values(chapterById);
export const chapterIds = chapters.map(chapter => chapter.id);
