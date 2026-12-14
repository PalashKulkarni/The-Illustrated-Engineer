"use client";

import { useRef } from "react";
import { chapterById } from "../../../../content/chapters";
import { Narrator } from "../../character/narrator";
import { useEntranceProgress } from "../../motion/scroll-progress";
import { contributionSpeech as speech } from "../../../../content/illustrated-dialogue";
import { Node, Trace } from "./network";
import styles from "./contributions.module.css";

export function ContributionsIntro() {
  const intro = useEntranceProgress(-.55);
  const graph = useRef<HTMLDivElement>(null);
  return <header data-thread="git" className={styles.intro} ref={intro}>
    <div className={styles.title}>
      <p className={styles.eyebrow}>0{chapterById.contributions.number} <span>—</span> {chapterById.contributions.name}</p>
      <h2 id="contributions-title">Nothing is<br/><em>built alone.</em></h2>
      <p className={styles.lede}>Small contributions. Shared ideas. Collective progress.</p>
    </div>
    <div ref={graph} className={styles.history} style={{ "--punch":speech.me, "--resolve":speech.resolved } as React.CSSProperties} role="img"
      aria-label="Illustrative Git history. Git blame traces the highlighted change back to me. Parallel branches grow from the same line.">
      <div className={styles.log}>
        <span>Illustrative history</span>
        <code>git blame</code>
      </div>
      <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <Trace d="M0 80H690" start={0} end={1.85}/>
        <Trace d="M690 80H435" start={speech.git} end={speech.who+.58} ink="gold"/>
        <Trace d="M435 80V105Q435 116 421 116H398" start={speech.pause} end={6.45} ink="gold"/>
        <g className={styles.fork}>
          <Trace d="M580 80C670 80 646 22 745 22H818C935 22 910 120 952 120" start={0} end={.8} ink="steel"/>
          <Trace d="M690 80H840C902 80 908 120 952 120" start={0} end={.68}/>
          <Trace d="M690 80C762 80 740 157 822 157H860C919 157 919 120 952 120" start={.08} end={.9} ink="gold"/>
          <Trace d="M952 120Q1000 120 1000 159V200" start={.8} end={1}/>
        </g>
      </svg>
      <Node x={14} y={40} start={.34}/><Node x={28} y={40} start={.73}/>
      <Node x={43.5} y={40} start={speech.blame+.32} ink="gold" major/>
      <Node x={58} y={40} start={1.53}/><Node x={69} y={40} start={1.79}/>
      <div className={styles.fork} aria-hidden="true">
        <Node x={77} y={11} start={.37} ink="steel"/><Node x={84} y={40} start={.34}/>
        <Node x={84} y={78.5} start={.55} ink="gold"/><Node x={95.2} y={60} start={.81} major/>
      </div>
      <div className={styles.author}>author <em>me</em></div>
    </div>
    <Narrator scene="contributions" onFrame={seconds => {
      graph.current?.style.setProperty("--seconds", seconds.toFixed(3));
    }} />
  </header>;
}

