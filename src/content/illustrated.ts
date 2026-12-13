import { academicResults, education } from "./education";
import { portfolio } from "./portfolio";

// Editorial copy can change independently of the portrait and dialogue.
export const identity = {
  name: portfolio.ownerName,
  role: "The Illustrated Engineer",
  introduction: {
    lead: "What makes a problem easier to solve?",
    detail: "I explore that question through algorithms, software engineering and research.",
  },
};

export const foundations = {
  institution: education.institution,
  degree: education.degree,
  startYear: education.startYear,
  endYear: education.endYear,
  perspective: "I’m interested in how the way we represent a problem shapes the solutions we can find. Mathematics and algorithms give me tools to explore that connection.",
  interests: ["Data Structures", "Algorithms", "Object-Oriented Programming", "Mathematical Foundations"],
  firstYearCgpa: academicResults.firstYearCgpa,
};
