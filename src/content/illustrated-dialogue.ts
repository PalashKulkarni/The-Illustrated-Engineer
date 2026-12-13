export type DialogueCue = Readonly<{
  id: string;
  text: string;
  start: number;
  end: number;
  anchor: "welcome" | "education" | "work" | "project" | "contributions" | "problem-solver" | "ending";
  tone?: "paper" | "graphite";
}>;

// Source-audio transcription with approved wording changes in both sections.
// Start and end govern display in media seconds.
export const dialogue = {
  person: [
    {id:"hey", text:"Hey, I'm Palash!", start:.6, end:1.58, anchor:"welcome", tone:"paper"},
    {id:"welcome", text:"Glad you’re here.", start:1.69, end:2.75, anchor:"welcome", tone:"paper"},
    {id:"invitation", text:"Come along, let me show you what I’ve been up to.", start:2.96, end:5.58,
      anchor:"welcome", tone:"paper"},
  ],
  foundations: [
    {id:"nirma", text:"This is Nirma University.", start:2.27, end:4.08, anchor:"education", tone:"graphite"},
    {id:"foundations", text:"The place where I am building my foundations in computer science.", start:4.28, end:7.72,
      anchor:"education", tone:"graphite"},
  ],
  work: [
    {id:"work-foundations", text:"Enough about the foundations.", start:.41, end:2.08, anchor:"work", tone:"paper"},
    {id:"work-built", text:"Let me show you what I’ve built,", start:2.29, end:3.9, anchor:"work", tone:"paper"},
    {id:"work-ideas", text:"and the ideas behind them.", start:3.99, end:6.16, anchor:"work", tone:"paper"},
  ],
  "problem-solver": [
    {id:"thinking", text:"Two hours of thinking,", start:.31, end:1.76, anchor:"problem-solver", tone:"paper"},
    {id:"coding", text:"ten minutes of coding,", start:1.76, end:3.15, anchor:"problem-solver", tone:"paper"},
    {id:"semicolon", text:"and one missing semicolon.", start:3.15, end:5.24, anchor:"problem-solver", tone:"paper"},
    {id:"competitive", text:"That’s competitive programming.", start:5.24, end:7.47, anchor:"problem-solver", tone:"paper"},
  ],
  contributions: [
    {id:"blame", text:"I used to blame my code.", start:.4, end:2.25, anchor:"contributions", tone:"paper"},
    {id:"inspect", text:"Then Git showed me exactly who wrote it.", start:2.25, end:5.15, anchor:"contributions", tone:"paper"},
    {id:"author", text:"Unfortunately, it was me.", start:5.15, end:7.83, anchor:"contributions", tone:"paper"},
  ],
  ending: [
    {id:"chequered-flag", text:"You might think this is the chequered flag.", start:1.15, end:3.58, anchor:"ending", tone:"paper"},
    {id:"lights-out", text:"For me, it’s barely lights out.", start:4.28, end:6.52, anchor:"ending", tone:"paper"},
  ],
} as const satisfies Record<string,readonly DialogueCue[]>;

export const contributionSpeech = { blame:.82, git:2.42, who:3.54, pause:5.15, me:6.74, resolved:7.08 };

const projectCue=(id:string,text:string,start:number,end:number,tone:DialogueCue["tone"]="paper"):DialogueCue=>
  ({id,text,start,end,anchor:"project",tone});

export const exhibitDialogue = {
  restaurant:[
    projectCue("restaurant-opening","Imagine running a busy restaurant.",.59,2.55),
    projectCue("restaurant-orders","We wanted to make taking orders",3.09,4.51),
    projectCue("restaurant-business","and understanding the business a little easier.",4.51,7.18),
  ],
  rescuel:[
    projectCue("rescuel-rider","What happens when a rider needs help",.79,2.63,"graphite"),
    projectCue("rescuel-question","but can’t ask for it?",2.85,4.15,"graphite"),
    projectCue("rescuel-problem","That’s the problem we wanted to explore.",5.06,7.18,"graphite"),
  ],
  quantumtrade:[
    projectCue("quantum-curiosity","I wanted to understand",1.09,2.30,"graphite"),
    projectCue("quantum-signals","how different market signals could come together",2.39,4.99,"graphite"),
    projectCue("quantum-decision","to influence a trading decision.",4.99,7.02,"graphite"),
  ],
  illustrated:[
    projectCue("studio-opening","And this one?",.70,1.58),
    projectCue("studio-experience","You’re already experiencing it.",2.20,4.05),
    projectCue("studio-portfolio","I wanted to make a portfolio",4.69,6.16),
    projectCue("studio-human","that felt a little more human.",6.16,7.60),
  ],
} as const satisfies Record<import("./work").ExhibitId, readonly DialogueCue[]>;
