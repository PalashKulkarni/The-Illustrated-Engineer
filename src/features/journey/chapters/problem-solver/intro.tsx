"use client";

import { useRef, type CSSProperties } from "react";
import { chapterById } from "../../../../content/chapters";
import { Narrator } from "../../character/narrator";
import { useEntranceProgress } from "../../motion/scroll-progress";
import { solver } from "../../../../content/problem-solver";
import styles from "./solver.module.css";

const thoughtNodes = [[42,143],[162,65],[191,191],[325,58],[325,107],[466,154]];
const segments = [[0,1],[0,2],[1,4],[2,4],[1,3],[3,5],[4,5]].map(([a,b]) => {
  const [x,y] = thoughtNodes[a];
  const [toX,toY] = thoughtNodes[b];
  const dx = toX-x;
  const dy = toY-y;
  return [x,y,Math.atan2(dy,dx)*180/Math.PI,Math.hypot(dx,dy)];
});

export function Intro() {
  const ref = useEntranceProgress<HTMLElement>(-.5);
  const drawing = useRef<HTMLDivElement>(null);
  return <header className={styles.hero} ref={ref}>
    <div className={styles.heroTitle}>
      <p className={styles.label}>0{chapterById["problem-solver"].number} <span>—</span> {chapterById["problem-solver"].name}</p>
      <h2 id="solver-title">Finding order<br/> <em>in chaos.</em></h2>
      <p>{solver.lede}</p>
    </div>
    <div className={styles.performanceDrawing} ref={drawing} aria-hidden="true">
      <div className={styles.timeLabels}><span>02h · Thinking</span><span>10m · Coding</span></div>
      <svg viewBox="0 0 515 220" preserveAspectRatio="none">
        {segments.map(([x,y,angle,length],i)=><line key={i} x1="0" y1="0" x2={length} y2="0" pathLength="1"
          style={{"--x":x+"px","--y":y+"px","--angle":angle+"deg","--line":i} as CSSProperties}/>)}
        {thoughtNodes.map(([x,y],i)=>
          <g className={styles.thoughtNode} key={i} transform={`translate(${x} ${y})`}>
            <circle r="5"/><text y="-12" textAnchor="middle">{[0,2,7,3,5,8][i]}</text>
          </g>)}
      </svg>
      <div className={styles.sampleCode}>
        <span><b>int</b> main() {"{"}</span><br/>
        <span className={styles.returnLine}>{"  "}<b>return</b> 0<span className={styles.semicolon}>;</span></span><br/>
        <span>{"}"}</span>
      </div>
      <span className={styles.glyph}>;</span>
      <span className={styles.compiler}>Illustrative compile · expected ‘;’</span>
      <span className={styles.compiles}>Illustrative compile · passed</span>
    </div>
    <Narrator scene="problem-solver" onFrame={seconds=>drawing.current?.style.setProperty("--seconds",seconds.toFixed(3))}/>
  </header>;
}

