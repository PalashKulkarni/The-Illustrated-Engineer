"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { exhibitPerformances, performances, sectionIds, type SectionId } from "./performances";
import { useJourneyAnalytics } from "../preferences";
import { exhibitOrder, type ExhibitId } from "../../../content/work";

type Visit = { chapter?:SectionId; exhibit?:ExhibitId };
type Region<T> = {id:T; element:HTMLElement; entry:number; exit:number};
type Span<T> = Omit<Region<T>, "element"> & { top:number; height:number };

function measure<T>(list:Region<T>[], offset:number):Span<T>[] {
  return list.map(({element,...region})=>{
    const rect=element.getBoundingClientRect();
    return {...region,top:rect.top+offset,height:rect.height};
  });
}
const ActiveVisit = createContext<Visit>({});
const Replay = createContext<() => void>(()=>{});
const ReplayVersion = createContext(0);

export function useReplayVersion() {
  return useContext(ReplayVersion);
}

export function useReplay() {
  return useContext(Replay);
}

export function useActiveVisit() {
  return useContext(ActiveVisit);
}

function regions<T extends string>(ids:readonly T[], registry:Partial<Record<T,{entry:number;exit:number}>>):Region<T>[] {
  return ids.flatMap(id=>{
    const element=document.getElementById(id), performance=registry[id];
    return element && performance?[{id,element,entry:performance.entry,exit:performance.exit}]:[];
  });
}

function chooseRegion<T extends string>(list:Span<T>[],current:T|undefined,viewport:number,offset:number) {
  let candidate:{id:T;share:number}|undefined;
  let incumbent:{share:number;exit:number}|undefined;
  for (const {id,top,height,entry,exit} of list){
    const relative=top-offset;
    const shown=Math.max(0,Math.min(relative+height,viewport)-Math.max(relative,0));
    const share=shown/Math.max(1,Math.min(viewport,height));
    if(id===current) incumbent={share,exit};
    if(share>=entry && (!candidate || share>candidate.share)) candidate={id,share};
  }
  if(!incumbent || incumbent.share<incumbent.exit) return candidate?.id;
  if(candidate && candidate.id!==current && candidate.share>incumbent.share+.19) return candidate.id;
  return current;
}

export function MotionDirector({children}: {children:ReactNode}) {
  const analytics=useJourneyAnalytics();
  const [visit,setVisit]=useState<Visit>({});
  const activeVisit=useRef<Visit>({});
  const [replayVersion,setReplayVersion]=useState(0);
  const replay=useCallback(()=>{
    // Let the native fragment handle scrolling and focus. Clear the outgoing
    // dialogue and prepare the opening in the same click as the return.
    analytics?.restart();
    setReplayVersion(version=>version+1);
    activeVisit.current={chapter:"person"};
    setVisit(activeVisit.current);
  },[analytics]);

  useEffect(()=>{
    const chapters=regions(sectionIds,performances);
    const exhibits=regions(exhibitOrder,exhibitPerformances);
    const endingStage=analytics ? document.querySelector("[data-ending-stage]") : null;
    let endingBounds:{top:number;height:number}|undefined;
    let frame=0;
    let chapterSpans:Span<SectionId>[], exhibitSpans:Span<ExhibitId>[];
    let dirty=true;
    function choose() {
      frame=0;
      const offset=scrollY;
      if (dirty) {
        dirty=false;
        chapterSpans=measure(chapters,offset);
        exhibitSpans=measure(exhibits,offset);
        const ending=endingStage?.getBoundingClientRect();
        endingBounds=ending ? {top:ending.top+offset,height:ending.height} : undefined;
      }
      const current=activeVisit.current;
      const chapter=chooseRegion(chapterSpans,current.chapter,innerHeight,offset);
      const exhibit=chapter==="work"?chooseRegion(exhibitSpans,current.exhibit,innerHeight,offset):undefined;
      if(chapter!==current.chapter || exhibit!==current.exhibit){
        activeVisit.current={chapter,exhibit};
        setVisit(activeVisit.current);
      }
      if (analytics && !document.hidden) {
        const viewport=innerHeight;
        const section=chapterSpans.find(span=>span.id===chapter);
        const project=exhibitSpans.find(span=>span.id===exhibit);
        const end=section ? section.top+section.height-offset : 0;
        const meaningful=(span:{top:number;height:number}|undefined)=>{
          if (!span) return false;
          const top=span.top-offset;
          const visible=Math.min(viewport,top+span.height)-Math.max(0,top);
          return visible>=Math.min(viewport,span.height)*.5;
        };
        analytics.observe({
          chapter:meaningful(section)?chapter:undefined,
          project:meaningful(project)?exhibit:undefined,
          atChapterEnd:end>=viewport*.42 && end<=viewport+2,
          endingVisible:meaningful(endingBounds),
        });
      }
    }
    function schedule() {
      if(!frame) frame=requestAnimationFrame(choose);
    }
    function invalidate() {
      dirty=true;
      schedule();
    }
    function visibilityChanged() {
      if (document.hidden) analytics?.observe({atChapterEnd:false,endingVisible:false});
      else schedule();
    }
    const size=new ResizeObserver(invalidate);
    size.observe(document.body);
    for(const {element} of [...chapters,...exhibits]) size.observe(element);
    for(const event of ["scroll","hashchange"]) addEventListener(event,schedule,{passive:true});
    addEventListener("resize",invalidate,{passive:true});
    addEventListener("pageshow",invalidate,{passive:true});
    if (analytics) document.addEventListener("visibilitychange",visibilityChanged);
    schedule();
    return ()=>{
      cancelAnimationFrame(frame);
      size.disconnect();
      if (analytics) document.removeEventListener("visibilitychange",visibilityChanged);
      removeEventListener("resize",invalidate);
      removeEventListener("pageshow",invalidate);
      for(const event of ["scroll","hashchange"]) removeEventListener(event,schedule);
    };
  },[analytics]);

  return <Replay.Provider value={replay}>
    <ReplayVersion.Provider value={replayVersion}>
      <ActiveVisit.Provider value={visit}>{children}</ActiveVisit.Provider>
    </ReplayVersion.Provider>
  </Replay.Provider>;
}

