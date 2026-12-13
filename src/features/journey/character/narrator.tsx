"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import type { DialogueCue } from "../../../content/illustrated-dialogue";
import { useJourneyAnalytics } from "../preferences";
import { ClipPlayer } from "./clip-player";
import { clipRoot } from "./clips";
import { Dialogue } from "./dialogue";
import { exhibitStaticQuery, getPerformance, type NarrationId } from "./performances";
import { useActiveVisit } from "./motion-director";
import styles from "../illustrated.module.css";

export function Narrator({scene,enabled=true,completeInScene=false,onFrame}: {
  scene:NarrationId; enabled?:boolean; completeInScene?:boolean; onFrame?:(seconds:number)=>void;
}) {
  const {chapter,exhibit}=useActiveVisit();
  const inVisit=chapter===scene || exhibit===scene;
  const active=(exhibit??chapter)===scene;
  const [hasFinished,setHasFinished]=useState(false);
  const performance=getPerformance(scene);
  if(!performance) return null;
  // Exhibit priority can suspend the chapter player while its visit remains intact.
  return <PerformanceVisit inVisit={inVisit} scene={scene}
    performance={performance} active={active} enabled={enabled} completeInScene={completeInScene}
    held={!inVisit&&hasFinished} rememberFinish={()=>setHasFinished(true)} onFrame={onFrame} />;
}

function PerformanceVisit({scene,performance,inVisit,active,enabled,completeInScene,held,rememberFinish,onFrame}: {
  scene:NarrationId; performance:NonNullable<ReturnType<typeof getPerformance>>; active:boolean; enabled:boolean;
  inVisit:boolean; completeInScene:boolean; held:boolean; rememberFinish:()=>void; onFrame?:(seconds:number)=>void;
}) {
  const analytics=useJourneyAnalytics();
  const stage=useRef<HTMLElement>(null);
  const time=useRef(0);
  const lastCue=useRef<string|undefined>(undefined);
  const [cue,setCue]=useState<DialogueCue>();
  const [reduced,setReduced]=useState(true);
  const [visible,setVisible]=useState(false);
  const [near,setNear]=useState(false);
  const [done,setDone]=useState(held);
  const [started,setStarted]=useState(false);

  const [failed,setFailed]=useState(false);
  const [visiting,setVisiting]=useState(inVisit);
  const [restReady,setRestReady]=useState(false);
  const [posterReady,setPosterReady]=useState(false);
  const [prepareRest,setPrepareRest]=useState(false);

  // Reset the visit without replacing the figure or its decoded artwork.
  if (visiting !== inVisit) {
    setVisiting(inVisit);
    setStarted(false);
    setDone(held);
    setFailed(false);
    setCue(undefined);
  }
  useLayoutEffect(()=>{
    time.current=0;
    lastCue.current=undefined;
  },[inVisit]);
  const exhibition=scene!=="person" && scene!=="foundations";
  const observeStage=active || exhibition;
  // Keep an interrupted guide paused in place during the same exhibit visit.
  const settled=done && restReady;

  useEffect(()=>{
    if(!observeStage) return;
    const media=matchMedia(exhibition && scene!=="work" && scene!=="contributions" && scene!=="problem-solver" && scene!=="ending"
      ? exhibitStaticQuery
      : "(prefers-reduced-motion: reduce)");
    const update=()=>setReduced(media.matches);
    update();
    const node=stage.current!;
    const observer=new IntersectionObserver(([entry])=>{
      const ratio=entry.intersectionRatio;
      setVisible(previous=>exhibition?ratio>=(previous ? .18 : .56):ratio>=.12);
    },{threshold:exhibition?[0,.18,.56]:[0,.12]});
    observer.observe(node);
    const preload=exhibition?new IntersectionObserver(([entry])=>setNear(entry.isIntersecting),{rootMargin:"200px 0px"}):undefined;
    preload?.observe(node);
    media.addEventListener("change",update);
    return ()=>{
      observer.disconnect();
      preload?.disconnect();
      media.removeEventListener("change",update);
    };
  },[observeStage,exhibition,scene]);

  const mount=active && (enabled || started)
    && (visible || exhibition && near) && !reduced && !settled && !failed;

  function updateCue(seconds:number) {
    onFrame?.(seconds);
    if(!prepareRest) setPrepareRest(true);
    if(exhibition && scene!=="work" && !started && seconds>0)setStarted(true);
    const current=performance.dialogue.find(line=>seconds>=line.start && seconds<line.end);
    if(lastCue.current===current?.id) return;
    lastCue.current=current?.id;
    setCue(current);
  }

  const play=mount && visible && (enabled || completeInScene);
  return <div className={styles.performance} data-work-performance={scene==="work"||undefined} data-narration={scene}>
    <figure ref={stage} className={styles.actor} data-scene={scene}
      data-painted={posterReady || settled || undefined} data-action={settled?"rest":performance.clip} data-active={(active&&enabled)||undefined} data-fallback={failed||undefined}
      style={{aspectRatio:`${performance.width} / ${performance.height}`}}>
      <picture>
        {scene!=="person" && <source media="(prefers-reduced-motion: reduce)" srcSet={clipRoot+performance.rest} />}
        <Image className={styles.still} src={clipRoot+performance.poster}
          width={performance.width} height={performance.height} onLoad={()=>setPosterReady(true)}
          preload={scene==="person"} decoding={scene==="person" ? "sync" : "async"} unoptimized alt={performance.alt} />
      </picture>
      {prepareRest && <Image className={styles.rest} src={clipRoot+performance.rest}
        width={performance.width} height={performance.height} loading="eager" unoptimized alt=""
        onLoad={()=>setRestReady(true)} onError={()=>setFailed(true)} />}
      {mount&&<ClipPlayer bufferOpening={scene==="person"} name={performance.clip} time={time} playing={play} frameAccurate={exhibition} rate={performance.rate}
        endAt={performance.endAt} onTime={updateCue}
        onFinish={()=>{
          setDone(true);
          setCue(undefined);
          rememberFinish();
          analytics?.performanceCompleted(scene);
        }}
        onFailure={()=>{setFailed(true);setCue(undefined);}}/>}
    </figure>
    <Dialogue cue={play?cue:undefined} transcript={performance.dialogue} />
  </div>;
}
