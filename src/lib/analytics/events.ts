import { chapterById, type ChapterId } from "../../content/chapters";
import { projectNames, type ExhibitId } from "../../content/work";
import type { NarrationId } from "../../features/journey/character/performances";

export const contactTypes = ["email","linkedin","github"] as const;
export type ContactType = typeof contactTypes[number];

type ChapterEvent = "chapter_viewed" | "chapter_completed";
type ProjectEvent = "project_viewed" | "project_source_clicked" | "technical_details_opened";

export type JourneyEvent =
  | { name:ChapterEvent; params:{chapter_id:ChapterId; chapter_number:number; chapter_name:string} }
  | { name:ProjectEvent; params:{project_id:ExhibitId; project_name:string} }
  | { name:"character_video_completed"; params:{character_id:NarrationId} }
  | { name:"contact_clicked"; params:{contact_type:ContactType} }
  | { name:"journey_started" | "audio_enabled" | "journey_completed" | "journey_restarted"; params?:never };

export function chapterEvent(name:ChapterEvent,id:ChapterId):JourneyEvent {
  const chapter=chapterById[id];
  return {name,params:{chapter_id:id,chapter_number:chapter.number,chapter_name:chapter.name}};
}

export function projectEvent(name:ProjectEvent,id:ExhibitId):JourneyEvent {
  return {name,params:{project_id:id,project_name:projectNames[id]}};
}
