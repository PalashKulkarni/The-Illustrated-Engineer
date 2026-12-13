"use client";

import { useEntranceProgress } from "./motion/scroll-progress";
import styles from "./illustrated.module.css";

const joins = {
  study: "M500 0C500 20 500 25 456 25H273C176 25 132 35 132 64",
  work: "M132 0C132 28 195 34 292 34H525C575 34 608 41 608 64",
} as const;

export function EditorialJoin({kind}: {kind:keyof typeof joins}) {
  const ref=useEntranceProgress<HTMLDivElement>(.32);
  const inkId=`${kind}-join-ink`;
  return <div className={styles.editorialJoin} data-thread={kind} ref={ref} aria-hidden="true">
    <svg viewBox="0 0 1000 64" preserveAspectRatio="none">
      <defs>
        <linearGradient id={inkId} x2="0%" y2="100%">
          <stop stopColor={kind==="study"?"#3155b5":"#abc2ff"} />
          <stop offset="100%" stopColor={kind==="study"?"#abc2ff":"#3155b5"} />
        </linearGradient>
      </defs>
      <path className={styles.seamInk} stroke={`url(#${inkId})`} d={joins[kind]} pathLength="1" />
    </svg>
  </div>;
}
