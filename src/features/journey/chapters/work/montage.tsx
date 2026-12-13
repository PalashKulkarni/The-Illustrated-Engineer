import Image from "next/image";
import { exhibitOrder, exhibits, type ExhibitId } from "../../../../content/work";
import type { ReactElement } from "react";
import { MontageTrack } from "./montage-track";
import styles from "./work.module.css";

const illustrations: Record<ExhibitId, ReactElement> = {
  restaurant: <div className={styles.miniMenu}>
      <em>À la carte</em>
      <i/><i/><i/>
      <span>Kitchen<br/>ticket</span>
    </div>,
    rescuel: <svg viewBox="0 0 240 128" className={styles.miniRoad}>
      <rect width="240" height="128" fill="#9ba6b6"/>
      <path fill="#465365" d="M0 63V25L62 52L89 40L145 60L190 32L240 18V63Z"/>
      <path fill="#232e3c" d="M0 42L108 63H132L240 37V128H0"/>
      <path fill="#515966" d="M116 62H124L224 128H16Z"/>
      <path d="M120 66V104M113 66L39 123M127 66L201 123" stroke="#eee1c5" strokeDasharray="6 4"/>
      <path d="M0 84L53 104L83 99H157L187 104L240 84V128H0" fill="#131923"/>
      <path d="M82 128A38 31 0 0 1 158 128" fill="none" stroke="#e09187" strokeWidth="3"/>
    </svg>,
    quantumtrade: <svg viewBox="0 0 240 128" className={styles.miniChart}>
      <rect width="240" height="128" fill="#142720"/>
      <path d="M10 32H230M10 64H230M10 96H230" stroke="#36483f"/>
      {[84,76,82,73,58,51,60,64,47,35,45,52,39,32,25].map((y,i)=>
        <g key={i} fill="currentColor" color={i%4===2 || i===7?"#e09d93":"#8bd4b7"}>
          <path d={`M${15+15*i} ${y-14}v35`} stroke="currentColor"/>
          <rect x={11+15*i} y={y-5} width="8" height={i%3===0?20:12}/>
        </g>)}
    </svg>,
    illustrated: <div className={styles.miniStudio}>
      <span>A more<br/><em>human</em><br/>portfolio.</span>
      <Image alt="" src="/illustrated/motion/illustrated-engineer-final-184.webp" width={520} height={840} unoptimized/>
    </div>
};

export function Montage() {
  return <MontageTrack>
    <svg viewBox="0 0 1200 160" fill="none" preserveAspectRatio="none" className={styles.ribbon} aria-hidden="true">
      <path pathLength="1" d="M0 88H225C308 88 300 40 370 40H472C580 40 543 125 665 125H814C890 125 899 72 980 72H1200"/>
    </svg>
    <svg viewBox="0 0 1200 160" fill="none" preserveAspectRatio="none" className={styles.ribbonLower} aria-hidden="true">
      <path pathLength="1" d="M0 98H178C381 98 380 52 590 52H675C854 52 915 89 1060 89H1200"/>
    </svg>
    {exhibitOrder.map(id=>{
      const {index,name,caption}=exhibits[id];
      return <figure key={id} className={styles.previewPlate}>
        <div className={styles.montageArt} aria-hidden="true">{illustrations[id]}</div>
        <figcaption>
          <p className={styles.previewName}><span aria-hidden="true">{index}</span> {name}</p>
          <p className={styles.previewCaption}>{caption}</p>
        </figcaption>
      </figure>;
    })}
  </MontageTrack>;
}
