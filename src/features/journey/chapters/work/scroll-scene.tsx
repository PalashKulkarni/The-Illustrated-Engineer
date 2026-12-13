"use client";

import { useEffect, useRef, useState } from "react";
import type { ExhibitId } from "../../../../content/work";
import { useScrollRegistry, type Subscriber } from "../../motion/scroll-progress";
import { beats, ease, marketPosition, sceneAt, storyProgress } from "./scene-state";
import { Narrator } from "../../character/narrator";
import Restaurant from "./restaurant";
import Ride from "./ride";
import Quantum from "./quantum";
import Studio from "./studio";
import styles from "./work.module.css";

const panels={restaurant:Restaurant,rescuel:Ride,quantumtrade:Quantum,illustrated:Studio};

function Guide({id,enabled}:{id:Exclude<ExhibitId,"illustrated">;enabled:boolean}) {
  return <div className={styles.guide} data-guide={id} data-guide-open={enabled||undefined}>
    {id==="rescuel" && <div className={styles.guideCopy} aria-hidden="true"><span className={styles.micro}>On the road</span><p>When a rider can’t call for help.</p></div>}
    <Narrator scene={id} enabled={enabled}/>
  </div>;
}

export function ScrollScene({id}:{id:ExhibitId}) {
  const registry=useScrollRegistry();
  const track=useRef<HTMLDivElement>(null);
  const frame=useRef<HTMLElement>(null);
  const road=useRef<SVGGElement>(null);
  const [state,setState]=useState(()=>({...sceneAt(id,0),guide:true}));
  useEffect(()=>{
    if (!registry || !track.current || !frame.current) return;
    const outer=track.current, surface=frame.current;
    const marks=Array.from(road.current?.querySelectorAll<SVGElement>("[data-mark],[data-post]")??[]);
    const properties=new Map<string,string>();
    let last=-1, lastTarget=-1, lastBeat=-1, lastTick=-1, lastGuide=false;
    let lastTravel=-1;
    const set=(name:string,value:number)=>{
      const next=value.toFixed(4);
      if(properties.get(name)===next) return;
      properties.set(name,next);
      surface.style.setProperty("--"+name,next);
    };
    const subscriber:Subscriber={track:outer,frame:surface,pacing:"scene",publish(progress,target){
      if(progress===last && target===lastTarget) return;
      last=progress;
      lastTarget=target;
      const story=storyProgress(progress);
      const rawStory=storyProgress(target);
      const guide=target<.19;

      if(id!=="illustrated"){
        set("guide-opacity",1-ease(progress,.145,.23));
        set("demo-opacity",ease(progress,.19,.29));
      }
      if(id==="restaurant") {
        set("conversation",ease(story,.065,.13));
        set("recognition",ease(story,.13,.21));
        set("second-item",ease(story,.18,.25));
        set("parsed",ease(story,.23,.33));
        set("pairing",ease(story,.37,.44));
        set("printed",ease(story,.54,.64));
        set("ticket-space",ease(story,.41,.54));
        set("owner-cut",ease(story,.68,.77));
        set("projected",ease(story,.84,.96));
      }
      if (id==="rescuel"){
        const disturbance=ease(story,.457,.479)*(1-ease(story,.479,.523));
        set("impact-offset",disturbance);
        set("alert",ease(story,.47,.50));
        const brake=Math.min(1,Math.max(0,(story-.477)/.093));
        const travel=3.4*Math.min(story,.477)+3*Math.min(story,.477)**2 + .36*(2*brake-brake*brake);
        set("landscape",travel);
        if(travel!==lastTravel) for(const mark of marks){
          const seed=Number(mark.dataset.mark??mark.dataset.post);
          const depth=(travel+seed)%1;
          const scale=.07+depth*depth*1.42;
          const side=mark.dataset.side;
          const x=side?500+Number(side)*(19+depth*depth*600):500;
          mark.setAttribute("transform",`translate(${x} ${253+depth*depth*372}) scale(${scale})`);
        }
        lastTravel=travel;
      }
      if(id==="quantumtrade"){
        const position=marketPosition(rawStory);
        set("trend-position",rawStory<.77?position:121);
        set("volatile-position",rawStory<.77?85:position);
        set("rule-reveal",ease(story,.348,.48));
        set("signal-reveal",ease(story,.565,.605));
        set("comparison",ease(story,.715,.77)*(1-ease(story,.77,.84)));
      }
      if(id==="illustrated"){
        set("type-reveal",ease(progress,0,.18));
        set("studio-dark",ease(story,.30,.46));
        set("studio-blue",ease(story,.56,.69)*(1-ease(story,.83,.978)));
        set("studio-split",ease(story,.55,.69)*(1-ease(story,.82,.965)));
        set("studio-ivory",ease(story,.84,.98));
      }
      const next=sceneAt(id,rawStory);
      if(next.beat===lastBeat && next.tick===lastTick && guide===lastGuide) return;
      lastBeat=next.beat;
      lastTick=next.tick;
      lastGuide=guide;
      setState({...next,guide});
    }};
    registry.add(subscriber);
    return ()=>{registry.delete(subscriber);};
  },[id,registry]);
  const Panel=panels[id];
  const timeline=beats[id];
  const [title,description]=timeline[state.beat];
  return <div className={styles.track} ref={track} data-story-track={id}>
    <figure ref={frame} className={styles.scene} data-scene-frame={id} data-beat={state.beat} data-tick={state.tick} data-guide-open={state.guide||undefined}>
      <div className={styles.frameArt}>
        <div className={styles.demonstration}><Panel beat={state.beat} tick={state.tick} road={road} guide={state.guide} /></div>
        {id!=="illustrated" && <Guide id={id} enabled={state.guide}/>}
      </div>
      <figcaption className={styles.sceneCaption}>
        <div className={styles.sceneProgress} aria-hidden="true">
          {timeline.map(([label],i)=><i key={label} data-passed={i<=state.beat||undefined} />)}
        </div>
        <div className={styles.beatCopy}><strong>{title}</strong><p>{description}</p></div>
      </figcaption>
    </figure>
  </div>;
}
