"use client";

import type { ReactNode } from "react";
import { useEntranceProgress } from "../../motion/scroll-progress";
import styles from "./work.module.css";

export function MontageTrack({children}:{children:ReactNode}) {
  const ref=useEntranceProgress<HTMLDivElement>(.22);
  return <div ref={ref} data-thread="montage" className={styles.montage}>{children}</div>;
}
