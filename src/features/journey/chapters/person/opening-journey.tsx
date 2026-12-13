"use client";

import { useLayoutEffect, useRef } from "react";
import { chapters, type ChapterId } from "../../../../content/chapters";
import { useReplayVersion } from "../../character/motion-director";
import styles from "../../illustrated.module.css";

type Annotation = { x:number; y:number; labelX:number; labelY:number };
const coordinates: Record<ChapterId,Annotation> = {
  person: { x:24, y:105, labelX:62, labelY:145 },
  foundations: { x:160, y:60, labelX:160, labelY:35 },
  work: { x:272, y:125, labelX:272, labelY:161 },
  contributions: { x:398, y:55, labelX:398, labelY:30 },
  "problem-solver": { x:549, y:104, labelX:515, labelY:200 },
  ending: { x:686, y:133, labelX:651, labelY:172 },
};
const annotations = chapters.map(({id,name})=>({title:name,...coordinates[id]}));

// Node coordinates are also segment endpoints, in travel order.
const curve = "M24 105C86 105 101 60 160 60S216 125 272 125C334 125 342 55 398 55C440 55 478 124 439 139C392 159 372 95 424 89C476 83 497 104 549 104S634 133 686 133";
const duration = 8400;

function nodePositions(path: SVGPathElement, length: number) {
  const samples = Array.from({length:385},(_,index)=>path.getPointAtLength(length*index/384));
  return annotations.map(({x,y})=>{
    const distance = (point:DOMPoint)=>(point.x-x)**2+(point.y-y)**2;
    let nearest=0, closest=distance(samples[0]);
    for (let index=1;index<samples.length;index++) {
      const candidate=distance(samples[index]);
      if (candidate<closest) {
        nearest=index;
        closest=candidate;
      }
    }
    return nearest/384;
  });
}

export function OpeningJourney() {
  const surface=useRef<SVGSVGElement>(null);
  const path=useRef<SVGPathElement>(null);
  const traveller=useRef<SVGCircleElement>(null);
  const nodes=useRef<(SVGGElement | null)[]>([]);
  const measurement=useRef<{length:number; stops:number[]}>(null);
  const version=useReplayVersion();

  useLayoutEffect(()=>{
    const svg=surface.current!, route=path.current!, point=traveller.current!;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let elapsed=0, previous=0, frame=0, visible=false, previousExit=-1;

    function stop() {
      cancelAnimationFrame(frame);
      frame=0;
      previous=0;
    }

    function render(progress:number) {
      const {length,stops}=measurement.current ??= (()=>{
        const length=route.getTotalLength();
        return {length,stops:nodePositions(route,length)};
      })();
      svg.style.setProperty("--draw",String(progress));
      const location=route.getPointAtLength(length*progress);
      point.setAttribute("transform",`translate(${location.x} ${location.y})`);
      nodes.current.forEach((node,index)=>{
        const age=progress-stops[index];
        if (!node) return;
        const revealed=String(age>=0 || progress===1);
        const emphasis=String(age>=0 && age<.048 && progress<1);
        if (node.dataset.revealed!==revealed) node.dataset.revealed=revealed;
        if (node.dataset.emphasis!==emphasis) node.dataset.emphasis=emphasis;
      });
    }

    function tick(now:number) {
      frame=0;
      if (previous) elapsed+=now-previous;
      previous=now;
      const progress=Math.min(1,elapsed/duration);
      render(progress);
      if (progress<1) frame=requestAnimationFrame(tick);
      else svg.dataset.journey="settled";
    }

    function updateExit() {
      if (!visible || document.hidden) return;
      const exit=Math.round(Math.min(1,Math.max(0,(scrollY - 16)/180))*100);
      if (exit===previousExit) return;
      previousExit=exit;
      svg.style.setProperty("--exit",String(exit/100));
    }

    function update() {
      updateExit();
      if (motion.matches) {
        stop();
        svg.dataset.journey="static";
        return;
      }
      if (!visible || document.hidden) {
        stop();
        return;
      }
      if (!frame && elapsed<duration) {
        svg.dataset.journey="drawing";
        frame=requestAnimationFrame(tick);
      }
    }

    // If hydration took long enough for the static fallback to appear,
    // keep the completed diagram visible through this first visit.
    if (version===0 && performance.now()>2800 && getComputedStyle(route).opacity==="1") {
      svg.dataset.journey="static";
      return;
    }
    svg.dataset.journey=motion.matches?"static":"starting";
    if (!motion.matches) render(0);
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      update();
    });
    observer.observe(svg);
    window.addEventListener("scroll",updateExit,{passive:true});
    motion.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      stop();
      observer.disconnect();
      window.removeEventListener("scroll",updateExit);
      motion.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",update);
    };
  },[version]);

  return <svg ref={surface} className={styles.curiosity} data-journey="pending" viewBox="0 0 716 216"
    role="img" aria-labelledby="journey-curve-title journey-curve-description">
    <title id="journey-curve-title">The journey ahead</title>
    <desc id="journey-curve-description">{annotations.map(chapter=>chapter.title).join(", ")}</desc>
    <g className={styles.construction} aria-hidden="true">
      <path d="M24 105H690M160 60V105M272 105V125M398 55V105M549 104V163M686 105V133"/>
      <circle cx="414" cy="109" r="37"/>
    </g>
    <path className={styles.journeyHandoff} d={curve} aria-hidden="true"/>
    <path className={styles.journeyExit} d="M686 133C708 133 714 157 714 216" pathLength="1" aria-hidden="true"/>
    <path ref={path} className={styles.journeyPath} d={curve} pathLength="1"/>
    {annotations.map(({title,x,y,labelX,labelY},index)=><g key={title}
      className={styles.journeyNode} ref={node=>{nodes.current[index]=node;}}>
      <circle cx={x} cy={y} r="6.5"/>
      <text x={labelX} y={labelY} textAnchor="middle">{title}</text>
    </g>)}
    <circle ref={traveller} className={styles.traveller} r="5.5" aria-hidden="true"/>
  </svg>;
}
