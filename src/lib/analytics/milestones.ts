import type { ChapterId } from "../../content/chapters";
import type { ExhibitId } from "../../content/work";
import type { NarrationId } from "../../features/journey/character/performances";
import { chapterEvent, projectEvent, type JourneyEvent } from "./events";

export type VisibilitySample = {
  chapter?:ChapterId;
  project?:ExhibitId;
  atChapterEnd:boolean;
  endingVisible:boolean;
};

const dwell = { chapter:700, project:650, completion:500, ending:850 };
const empty:VisibilitySample={atChapterEnd:false,endingVisible:false};

export function journeyMilestones(send:(event:JourneyEvent)=>void) {
  const viewed=new Set<ChapterId>();
  const completed=new Set<ChapterId>();
  const projects=new Set<ExhibitId>();
  const details=new Set<ExhibitId>();
  const performances=new Set<NarrationId>();
  const pending=new Map<string,ReturnType<typeof setTimeout>>();
  let active=false, endingReached=false, sample=empty;

  function observe(next:VisibilitySample) {
    if (!active) return;
    sample=next;
    const {chapter,project,atChapterEnd,endingVisible}=next;
    const candidates=new Map<string,{duration:number;complete:()=>void}>();
    if (chapter && !viewed.has(chapter)) candidates.set("view:"+chapter,{duration:dwell.chapter,complete:()=>{
      viewed.add(chapter);
      if (chapter==="person") send({name:"journey_started"});
      send(chapterEvent("chapter_viewed",chapter));
    }});
    if (chapter && atChapterEnd && viewed.has(chapter) && !completed.has(chapter)) {
      candidates.set("end:"+chapter,{duration:dwell.completion,complete:()=>{
        completed.add(chapter);
        send(chapterEvent("chapter_completed",chapter));
      }});
    }
    if (project && !projects.has(project)) candidates.set("project:"+project,{duration:dwell.project,complete:()=>{
      projects.add(project);
      send(projectEvent("project_viewed",project));
    }});
    if (endingVisible && !endingReached) candidates.set("ending",{duration:dwell.ending,complete:()=>{
      endingReached=true;
      send({name:"journey_completed"});
    }});
    for (const [key,timer] of pending) if (!candidates.has(key)) {
      clearTimeout(timer);
      pending.delete(key);
    }
    for (const [key,{duration,complete}] of candidates) {
      if (pending.has(key)) continue;
      pending.set(key,setTimeout(()=>{
        pending.delete(key);
        complete();
        observe(sample);
      },duration));
    }
  }

  function reset() {
    for (const timer of pending.values()) clearTimeout(timer);
    pending.clear();
    viewed.clear();
    completed.clear();
    projects.clear();
    details.clear();
    performances.clear();
    endingReached=false;
    sample=empty;
  }

  return {
    observe,
    setActive(next:boolean) {
      if (active===next) return;
      active=next;
      reset();
    },
    restart() {
      if (!active) return;
      send({name:"journey_restarted"});
      reset();
    },
    detailsOpened(id:ExhibitId) {
      if (!active || details.has(id)) return;
      details.add(id);
      send(projectEvent("technical_details_opened",id));
    },
    performanceCompleted(id:NarrationId) {
      if (!active || performances.has(id)) return;
      performances.add(id);
      send({name:"character_video_completed",params:{character_id:id}});
    },
  };
}
