"use client";

import { useRef } from "react";
import { chapterById } from "../../../../content/chapters";
import { ending } from "../../../../content/ending";
import { identity } from "../../../../content/illustrated";
import { Narrator } from "../../character/narrator";
import { useReplay } from "../../character/motion-director";
import { useEntranceProgress } from "../../motion/scroll-progress";
import { PreferencesMenu } from "../../preferences";
import styles from "./ending.module.css";

function ReturnBoundary() {
  const ref = useEntranceProgress<HTMLDivElement>(.18);
  return <div className={styles.boundary} data-thread="return" ref={ref} aria-hidden="true">
    <svg viewBox="0 0 1200 168" preserveAspectRatio="none">
      <defs>
        <linearGradient id="return-ink">
          <stop stopColor="#8da9f4"/>
          <stop offset=".52" stopColor="#5e80c6"/>
          <stop offset="1" stopColor="#3155b5"/>
        </linearGradient>
        <linearGradient id="return-paper" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#e6e4e0"/>
          <stop offset="1" stopColor="#f3f1eb"/>
        </linearGradient>
      </defs>
      <path className={styles.paperEdge} d="M0 95C227 110 401 156 659 90S966 45 1200 43V168H0Z" fill="url(#return-paper)"/>
      <path className={styles.thread} d="M1198 0Q1198 12 1178 12H1015L977 32H790L744 49H662C561 49 515 104 402 129S154 147 66 147" pathLength="1"/>
      <circle className={styles.threadEnd} cx="66" cy="147" r="3"/>
    </svg>
  </div>;
}

export function EndingChapter() {
  const replay = useReplay();
  const stage = useRef<HTMLDivElement>(null);
  return <section id="ending" className={styles.chapter} aria-labelledby="ending-title">
    <ReturnBoundary />
    <div ref={stage} className={styles.stage} data-ending-stage>
      <p className={styles.kicker}><span>0{chapterById.ending.number}</span><span className={styles.dash}>—</span> {chapterById.ending.name}</p>
      <div className={styles.spread}>
        <div className={styles.message}>
          <h2 id="ending-title">To be <em>continued.</em></h2>
          <svg className={styles.inkMark} viewBox="0 0 640 36" preserveAspectRatio="none" aria-hidden="true">
            <path d="M634 2C607 19 566 26 520 26H155C86 26 64 26 9 31" pathLength="1"/>
            <circle cx="9" cy="31" r="2.6"/>
          </svg>
          <p>{ending.thanks}</p>
          <p className={styles.reflection}>{ending.reflection}</p>
        </div>
        <div className={styles.portrait}>
          <Narrator scene="ending" onFrame={seconds=>stage.current?.style.setProperty("--farewell-time",seconds.toFixed(3))}/>
        </div>
        <div className={styles.credit}>
          <p>{identity.name}</p>
          <ul aria-label={`Contact ${identity.name}`}>
            {ending.contacts.map(contact=><li key={contact.label}>
              <a href={contact.href} aria-label={contact.name} data-contact={contact.id}
                {...("external" in contact ? {target:"_blank", rel:"noopener noreferrer"} : {})}>
                {contact.label}<span aria-hidden="true">↗</span>
              </a>
            </li>)}
          </ul>
        </div>
      </div>
      <footer className={styles.imprint}>
        <div className={styles.colophon}>
          <span>{ending.imprint}</span><p>{ending.signOff}</p>
          <PreferencesMenu />
        </div>
        <a href="#person" onClick={event=>{
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button===0) replay();
        }}>{ending.repeat} <span aria-hidden="true">↺</span></a>
      </footer>
    </div>
  </section>;
}

