import type { Metadata, Viewport } from "next";

export const publicSite = {
  title: "The Illustrated Engineer",
  url: "https://palash-being-built.vercel.app/",
  description: "An illustrated journey through the education, projects, open-source contributions and problem-solving experiences of Palash Kulkarni — a computer science student who is still being built.",
  image: "/illustrated/portrait.webp",
} as const;

export function canIndex(env:NodeJS.ProcessEnv=process.env) {
  return env.VERCEL_ENV==="production" && env.PORTFOLIO_INDEXING==="1";
}

export const journeyViewport:Viewport={themeColor:"#f3f1eb"};

export function journeyMetadata():Metadata {
  const index=canIndex();
  const socialImage={url:publicSite.image,alt:"Illustrated portrait of Palash Kulkarni"};
  return {
    title:{absolute:publicSite.title},
    description:publicSite.description,
    metadataBase:new URL(publicSite.url),
    alternates:{canonical:"/"},
    icons:{icon:"/illustrated/mark.svg"},
    robots:{index,follow:index},
    openGraph:{title:publicSite.title,description:publicSite.description,type:"website",
      url:publicSite.url,images:[socialImage]},
    twitter:{card:"summary",title:publicSite.title,description:publicSite.description,images:[publicSite.image]},
  };
}
