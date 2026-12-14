"use client";

import { useEntranceProgress } from "../../motion/scroll-progress";
import { Intro } from "./intro";
import { Dedication } from "./dedication";
import styles from "./solver.module.css";

function Boundary() {
  const ref = useEntranceProgress<HTMLDivElement>(-.16);
  return <div className={styles.boundary} data-thread="graph" ref={ref} aria-hidden="true">
    <svg viewBox="0 0 1000 155" preserveAspectRatio="none">
      <defs><linearGradient id="solver-boundary-ink" x2="0%" y2="100%">
        <stop stopColor="#93c9a3"/><stop offset="1" stopColor="#8da9f4"/>
      </linearGradient></defs>
      <path d="M0 0H1000V31C812 71 727 29 572 59S277 101 0 75Z" fill="#101713"/>
      <path className={styles.boundaryTrunk} d="M500 0V24" pathLength="1"/>
      <path className={styles.boundaryTrace} d="M500 24C500 57 610 39 610 69V95L675 143H1000" pathLength="1"/>
      <path className={styles.boundaryTrace} d="M500 24C500 57 390 39 390 69V95L325 143H0" pathLength="1"/>
      <circle cx="390" cy="95" r="4"/><circle cx="610" cy="95" r="4"/>
    </svg>
  </div>;
}

export function SolverChapter() {
  return <section id="problem-solver" className={styles.chapter} aria-labelledby="solver-title">
    <Boundary />
    <Intro />
    <Dedication />
  </section>;
}

