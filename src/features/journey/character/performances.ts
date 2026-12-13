import { chapterIds, type ChapterId } from "../../../content/chapters";
import { dialogue, exhibitDialogue, type DialogueCue } from "../../../content/illustrated-dialogue";
import { clips, type ClipName } from "./clips";
import type { ExhibitId } from "../../../content/work";

export const exhibitStaticQuery="(prefers-reduced-motion: reduce), (max-height: 560px), (max-width: 420px) and (max-height: 620px)";

type Performance = {
  clip: ClipName;
  poster: string;
  rest: string;
  width: number;
  height: number;
  alt: string;
  rate: number;
  endAt?: number;
  entry: number;
  exit: number;
  dialogue: readonly DialogueCue[];
};

export const performances = {
  person: {
    clip:"welcome-final", poster:"welcome-final-0.webp", rest:"welcome-final-153.webp",
    width:384, height:864, rate:1, endAt:153/24, entry:.47, exit:.23, dialogue:dialogue.person,
    alt:"Illustrated Palash in blue spectacles, a black turtleneck and jeans.",
  },
  foundations: {
    clip:"education-final", poster:"education-final-0.webp", rest:"education-final-186.webp",
    width:620, height:720, rate:1, endAt:186/24, entry:.47, exit:.23, dialogue:dialogue.foundations,
    alt:"Illustrated Palash in the Foundations section.",
  },
  work: {
    clip:"projects-final", poster:"projects-final-0.webp", rest:"projects-final-164.webp",
    width:448, height:840, rate:1, endAt:6.833, entry:.47, exit:.23, dialogue:dialogue.work,
    alt:"Illustrated Palash introduces the exhibition with an open-palm gesture.",
  },
  "problem-solver": {
    clip:"problem-solver-final", poster:"problem-solver-final-0.webp", rest:"problem-solver-final-189.webp",
    width:624, height:1056, rate:1, entry:.50, exit:.23, dialogue:dialogue["problem-solver"],
    alt:"Illustrated Palash thinking, then gesturing with open hands.",
  },
  contributions: {
    clip:"contributions-hd-final", poster:"contributions-hd-final-0.webp", rest:"contributions-hd-final-189.webp",
    width:660, height:1072, rate:1, entry:.52, exit:.23, dialogue:dialogue.contributions,
    alt:"Illustrated Palash walks forward, gestures and settles with his arms at his sides.",
  },
  ending: {
    clip:"ending-final", poster:"ending-final-0.webp", rest:"ending-final-191.webp",
    width:404, height:1232, rate:1, entry:.52, exit:.23, dialogue:dialogue.ending,
    alt:"Illustrated Palash in blue glasses and a black turtleneck.",
  },
} as const satisfies Record<ChapterId,Performance>;

export type SectionId = ChapterId;
export const sectionIds = chapterIds;

function exhibitTake(id:ExhibitId,clip:ClipName,width:number):Performance {
  const last=clips[clip].lastFrame;
  return {
    clip,poster:clip+"-0.webp",rest:clip+"-"+last+".webp",width,height:840,rate:1,
    entry:.47,exit:.23,dialogue:exhibitDialogue[id],
    alt:"Illustrated Palash introduces "+clips[clip].label+".",
  };
}

export const exhibitPerformances:Record<ExhibitId,Performance>={
  restaurant:exhibitTake("restaurant","restaurant-final",496),
  rescuel:exhibitTake("rescuel","rescuel-final",432),
  quantumtrade:exhibitTake("quantumtrade","quantumtrade-final",352),
  illustrated:exhibitTake("illustrated","illustrated-engineer-final",520),
};
export type NarrationId=SectionId|ExhibitId;

export function getPerformance(id:NarrationId):Performance|undefined {
  return isSection(id) ? performances[id] : exhibitPerformances[id];
}

function isSection(id: NarrationId): id is SectionId {
  return sectionIds.some(section => section === id);
}

export const publicClipFiles = new Set(
  [...Object.values(performances),...Object.values(exhibitPerformances)].flatMap(
    performance=>[clips[performance.clip].src,performance.poster,performance.rest],
  ),
);
