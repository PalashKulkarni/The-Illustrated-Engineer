import type { CSSProperties } from "react";
import styles from "./contributions.module.css";

export type Ink = "sage" | "gold" | "steel";
export function timing(start: number, end: number, ink: Ink = "sage") {
  return { "--start":start, "--span":end-start, color:"var(--"+ink+")" } as CSSProperties;
}

// The same unit-length stroke draws and retracts with its parent's clock.
export function Trace({ d, start, end, ink, pulse = true }: {
  d:string; start:number; end:number; ink?:Ink; pulse?:boolean;
}) {
  return <g className={styles.trace} style={timing(start,end,ink)}>
    <path d={d} pathLength="1" />
    {pulse && <path d={d} pathLength="1" className={styles.tip} />}
  </g>;
}

export function Node({ x,y,start,ink,major }: {
  x:number; y:number; start:number; ink?:Ink; major?:boolean;
}) {
  return <i className={styles.node} data-major={major || undefined}
    style={{ ...timing(start,start+.085,ink), left:x+"%", top:y+"%" }} />;
}

