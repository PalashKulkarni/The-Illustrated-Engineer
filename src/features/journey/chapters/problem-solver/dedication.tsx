"use client";

import { useRef } from "react";
import { solver } from "../../../../content/problem-solver";
import { usePinnedProgress } from "../../motion/scroll-progress";
import styles from "./solver.module.css";

type Point = readonly [x: number, y: number];
type Segment = readonly [from: Point, to: Point];

const digits = [3,1,4,1,5,9];
const cellLeft = (index: number) => 12 + index * 55;
const cells: Segment[] = digits.flatMap((_, index) => {
  const left = cellLeft(index), right = left + 49;
  return [
    [[left,146],[right,146]], [[right,146],[right,216]],
    [[right,216],[left,216]], [[left,216],[left,146]],
  ];
});
const brackets: Segment[] = [
  [[422,131],[398,131]], [[398,131],[398,224]], [[398,224],[422,224]],
  [[586,131],[610,131]], [[610,131],[610,224]], [[610,224],[586,224]],
];
const vertices: Point[] = [[705,185],[784,116],[789,250],[886,159],[968,219]];
const lattice: Segment[] = [[0,1],[0,2],[1,2],[1,3],[2,3],[2,4],[3,4]]
  .map(([from,to]) => [vertices[from], vertices[to]]);
const traversal = [0,1,3,4].map((vertex,index) => `${index ? "L" : "M"}${vertices[vertex].join(" ")}`).join("");
const routes = [cells,brackets,lattice];

function ramp(value: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function linework(phase: number, group: number) {
  return routes[group].map(([from,to],i) => {
    const rail = (i + group) % 4;
    const column = Math.floor(i / 4);
    const x = 35 + group*294 + column*47 + rail*6;
    const y = rail < 2 ? 24 + rail*19 : 292 + (rail-2)*21;
    const length = 55 + group*22;
    const move = ramp(phase,.12 + rail*.022,.64 + group*.045);
    const lerp = (start:number,end:number) => Math.round((start + (end-start)*move)*100)/100;
    return `M${lerp(from[0],x)} ${lerp(from[1],y)}L${lerp(to[0],x+length)} ${lerp(to[1],y)}`;
  }).join("");
}

export function Dedication() {
  const strands = useRef<(SVGPathElement | null)[]>([]);
  const lastGeometry = useRef(1);
  const { track, frame } = usePinnedProgress((progress, surface) => {
    surface.style.setProperty("--scene", progress.toFixed(4));
    const geometry = Math.round(Math.max(.12,Math.min(.73,progress))*1000)/1000;
    if (geometry === lastGeometry.current) return;
    lastGeometry.current = geometry;
    strands.current.forEach((strand,index) => strand?.setAttribute("d",linework(geometry,index)));
  });
  return <section className={styles.dedicationTrack} id="dedication" ref={track} aria-label="The dedication">
    <span id="origin-title" className={styles.bookmark} aria-hidden="true" />
    <span id="shortest-path" className={styles.bookmark} aria-hidden="true" />
    <span id="path-title" className={styles.bookmark} aria-hidden="true" />
    <span id="contest-title" className={styles.bookmark} aria-hidden="true" />
    <h3 id="pursuit-title" className={styles.achievementBookmark} tabIndex={-1}>The dedication</h3>
    <figure className={styles.dedicationFrame} ref={frame}>
      <header className={styles.dedicationHeader}>
        <p className={styles.label}>The art of thinking</p>
        <p>{solver.story}</p>
      </header>

      <div className={styles.achievementStage}>
        <svg className={styles.assembly} viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="dedication-ink">
              <stop stopColor="#9fbafa"/>
              <stop offset=".53" stopColor="#aec3fb"/>
              <stop offset="1" stopColor="#8da9f4" stopOpacity=".95"/>
            </linearGradient>
          </defs>
          <path className={styles.feeder} pathLength="1" d="M0 0V90Q0 115 26 115H48L82 82H251L295 107H418L452 72H723L763 107H953"/>
          <g className={styles.motifs}>
            <g className={styles.strands}>
              {routes.map((_, index)=><path key={index} pathLength="1" d={linework(1,index)}
                ref={node=>{strands.current[index]=node;}}/>)}
            </g>
            <g className={styles.tokens}>
              <path className={styles.traversal} d={traversal}/>
            </g>
          </g>
          <path className={styles.outgoing} pathLength="1" d="M22 327H355L389 310H452L487 323H826L867 308H955Q985 308 998 340"/>
          <circle className={styles.signal} cx="826" cy="323" r="4"/>
        </svg>
        <div className={styles.motifLabels} aria-hidden="true">
          {digits.map((digit,index) => <span key={index} className={styles.arrayDigit}
            style={{ left:`${(cellLeft(index)+24.5)/10}%` }}><small>{index}</small>{digit}</span>)}
          <span className={styles.stringTokens}><span>“Alice”</span><span>“Bob”</span></span>
          {vertices.map(([x,y],index) => <span className={styles.vertexLabel} key={x}
            style={{ left:`${x/10}%`, "--label-top":`${y/3.4}%` } as React.CSSProperties}>{index+1}</span>)}
        </div>
        <p className={styles.favorites}>Drawn to {solver.favorites.toLowerCase()}.</p>
        <dl className={styles.figures}>
          <div className={styles.solved}>
            <dt>Problems solved across platforms</dt>
            <dd aria-label={solver.solved}>
              {Array.from(solver.solved).map((digit,i)=><span aria-hidden="true" key={i}
                style={{"--digit":i} as React.CSSProperties}>{digit}</span>)}
            </dd>
          </div>
        </dl>
        <dl className={styles.ratings}>
          {solver.ratings.map(rating => <div className={styles.rating} data-platform={rating.mark} key={rating.mark}>
            <dt><PlatformMark mark={rating.mark}/><span>{rating.platform}<small>{rating.label}</small></span></dt>
            <dd>{rating.value}{"rank" in rating && <small>{rating.rank}</small>}</dd>
          </div>)}
        </dl>
      </div>

      <figcaption className={styles.achievementEnd}>
        <p className={styles.contests}><strong>{solver.contests}</strong> Contests</p>
        <ul className={styles.platforms} aria-label="Other competitive programming platforms">
          {solver.platforms.map(({platform,mark}) => <li key={platform}><PlatformMark mark={mark}/>{platform}</li>)}
        </ul>
        <p className={styles.closing}>{solver.closing}</p>
      </figcaption>
    </figure>
  </section>;
}


function PlatformMark({mark}: {mark:string}) {
  return <span className={styles.platformMark} style={{ maskImage:`url(/illustrated/platforms/${mark}.svg)` }} aria-hidden="true"/>;
}
