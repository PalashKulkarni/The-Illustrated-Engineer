import { githubProfile } from "./contributions";
import { portfolio } from "./portfolio";

export const ending = {
  thanks:"Thank you for being a part of this chapter.",
  reflection:"There's still a lot to learn, a lot to build, and probably a few more semicolons to forget. This is simply where my story stands today — not where it ends.",
  signOff:"Built by Palash. Including Palash.",
  imprint:"The Illustrated Engineer",
  repeat:"Experience the journey again",
  contacts:[
    { id:"email", label:"Email", name:`Email ${portfolio.ownerName}`, href:"mailto:palashkulkarni737@gmail.com" },
    { id:"linkedin", label:"LinkedIn", name:`${portfolio.ownerName} on LinkedIn`, href:"https://www.linkedin.com/in/palash-kulkarni-306b7838a/", external:true },
    { id:"github", label:"GitHub", name:`${portfolio.ownerName} on GitHub`, href:githubProfile, external:true },
  ],
} as const;

