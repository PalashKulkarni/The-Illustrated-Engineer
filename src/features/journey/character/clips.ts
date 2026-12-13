type Clip = {
  label: string;
  src: string;
  lastFrame: number;
  duration: number;
};

export const clipRoot = "/illustrated/motion/";

function clip(stem:string,label:string,lastFrame:number):Clip {
  return {label,src:stem+"-final.webm",lastFrame,duration:(lastFrame+1)/24};
}

export const clips = {
  "welcome-final": clip("welcome","Welcome with spoken dialogue",189),
  "education-final": clip("education","Education with spoken dialogue",189),
  "projects-final": clip("projects","The Work introduction",164),
  "restaurant-final": clip("restaurant","Restaurant Co-Pilot",178),
  "rescuel-final": clip("rescuel","Rescuel",180),
  "quantumtrade-final": clip("quantumtrade","QuantumTrade",178),
  "illustrated-engineer-final": clip("illustrated-engineer","The Illustrated Engineer",184),
  "problem-solver-final": clip("problem-solver","The Problem Solver",189),
  "ending-final": clip("ending","The Ending",191),
  "contributions-hd-final": clip("contributions-hd","The Contributions",189),
} as const;

export type ClipName = keyof typeof clips;
