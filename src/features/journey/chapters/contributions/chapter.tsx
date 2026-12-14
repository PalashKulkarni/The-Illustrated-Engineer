"use client";

import { useEntranceProgress } from "../../motion/scroll-progress";
import { ContributionsIntro } from "./intro";
import { ActivityScene, AchievementScene } from "./scenes";
import styles from "./contributions.module.css";

export function ContributionsChapter() {
  const ref=useEntranceProgress<HTMLDivElement>(.26);
  return <section id="contributions" className={styles.chapter} aria-labelledby="contributions-title">
    <div ref={ref} data-thread="forest" className={styles.threshold} aria-hidden="true">
      <svg viewBox="0 0 1200 112" preserveAspectRatio="none">
        <path d="M0 0H1200V24C1010 9 925 99 699 78S254 36 0 98Z" fill="#f3f1eb" />
        <path d="M730 0C730 32 716 60 642 60H128C63 60 52 89 52 112" fill="none" className={styles.thresholdInk} pathLength="1" stroke="url(#work-to-open)" />
        <defs><linearGradient id="work-to-open" x2="1" y2="1">
          <stop stopColor="#3155b5" /><stop offset="100%" stopColor="#93c9a3" />
        </linearGradient></defs>
        
      </svg>
    </div>
    <ContributionsIntro />
    <ActivityScene />
    <AchievementScene />
  </section>;
}
