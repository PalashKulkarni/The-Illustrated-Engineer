"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { approachProgress, type Pacing } from "./cinematic-progress";
import { exhibitStaticQuery } from "../character/performances";

export type Subscriber = {
  track:HTMLElement;
  frame?:HTMLElement;
  finishAt?:number;
  pacing?:Pacing;
  publish:(presented:number, target:number)=>void;
};
type Presentation = { progress:number; target:number; changed:number };
type SceneBounds = { top:number; height:number; pin:number; frameHeight:number };
const ScrollRegistry = createContext<Set<Subscriber>|undefined>(undefined);
export function useScrollRegistry() {
  return useContext(ScrollRegistry);
}

export function ScrollExhibition({children}:{children:ReactNode}) {
  const [subscribers]=useState(()=>new Set<Subscriber>());
  useEffect(()=>{
    const preference=matchMedia(exhibitStaticQuery);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const measurements=new Map<Subscriber,SceneBounds>();
    const presented=new Map<Subscriber,Presentation>();
    let pending=0, lastFrame=0, previousScroll=scrollY, viewport=0, maxScroll=0;
    let measure=true, sample=true;
    let visible=new Map<Subscriber,number>();

    function draw(now:number) {
      pending=0;
      if (document.hidden) {
        lastFrame=0;
        return;
      }
      const offset=measure || sample ? scrollY : previousScroll;
      const initial=measurements.size===0;
      if (measure) {
        viewport=innerHeight;
        maxScroll=document.documentElement.scrollHeight-viewport;
        measurements.clear();
        for (const scene of subscribers) {
          const rect=scene.track.getBoundingClientRect();
          measurements.set(scene,{
            top:rect.top+offset, height:rect.height,
            pin:scene.frame ? parseFloat(getComputedStyle(scene.frame).top)||0 : 0,
            frameHeight:scene.frame?.offsetHeight ?? 0,
          });
        }
        measure=false;
      }
      if (sample) {
        const next=new Map<Subscriber,number>();
        for (const [scene,bounds] of measurements) {
          const top=bounds.top-offset;
          if (top+bounds.height<=0 || top>=viewport) continue;
          let target=1;
          if (!reduced.matches && !(scene.frame && preference.matches)) {
            const travelled=scene.frame ? bounds.pin-top : viewport-top;
            const travel=scene.frame ? bounds.height-bounds.frameHeight :
              Math.min(viewport*(1-(scene.finishAt??0)),travelled+maxScroll-offset);
            target=Math.max(0,Math.min(1,travelled/Math.max(1,travel)));
          }
          next.set(scene,target);
          if (!presented.has(scene)) {
            // A deep link starts at the destination. A scrolling entry only
            // borrows a short lead-in from the side the visitor came from.
            const from=offset>=previousScroll ? Math.max(0,target-.32) : Math.min(1,target+.32);
            presented.set(scene,{progress:initial ? target : from,target,changed:now});
          }
        }
        for (const scene of visible.keys()) if (!next.has(scene)) presented.delete(scene);
        visible=next;
        previousScroll=offset;
        sample=false;
      }

      const elapsed=lastFrame ? Math.min(.05,(now-lastFrame)/1000) : 1/60;
      lastFrame=now;
      let settling=false;
      for (const [scene,target] of visible) {
        const state=presented.get(scene)!;
        if (target!==state.target) {
          state.target=target;
          state.changed=now;
        }
        const immediate=reduced.matches || (scene.frame && preference.matches);
        state.progress = scene.pacing && !immediate
          ? approachProgress(state.progress,target,elapsed,now-state.changed,scene.pacing)
          : target;
        scene.publish(state.progress,target);
        settling ||= state.progress!==target;
      }
      if (settling) pending=requestAnimationFrame(draw);
      else lastFrame=0;
    }
    function schedule() {
      sample=true;
      if (!pending) pending=requestAnimationFrame(draw);
    }
    function resize() {
      measure=true;
      schedule();
    }
    const observer=new ResizeObserver(resize);
    observer.observe(document.body);
    for (const scene of subscribers) {
      observer.observe(scene.track);
      if (scene.frame) observer.observe(scene.frame);
    }
    for (const event of ["scroll","hashchange","pageshow"]) addEventListener(event,schedule,{passive:true});
    addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",schedule);
    preference.addEventListener("change",resize);
    reduced.addEventListener("change",resize);
    schedule();
    return ()=>{
      cancelAnimationFrame(pending);
      observer.disconnect();
      for (const event of ["scroll","hashchange","pageshow"]) removeEventListener(event,schedule);
      removeEventListener("resize",resize);
      document.removeEventListener("visibilitychange",schedule);
      preference.removeEventListener("change",resize);
      reduced.removeEventListener("change",resize);
    };
  },[subscribers]);
  return <ScrollRegistry.Provider value={subscribers}>{children}</ScrollRegistry.Provider>;
}

export function useEntranceProgress<T extends HTMLElement = HTMLElement>(finishAt = 0, pacing:Pacing = "ink") {
  const registry = useContext(ScrollRegistry);
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!registry || !ref.current) return;
    const track = ref.current;
    let last = -1;
    const scene: Subscriber = {
      track, finishAt, pacing,
      publish(progress) {
        const next = Math.round(progress * 10000);
        if (next === last) return;
        last = next;
        track.style.setProperty("--progress", String(next / 10000));
      },
    };
    registry.add(scene);
    return () => { registry.delete(scene); };
  }, [registry, finishAt, pacing]);
  return ref;
}

export function usePinnedProgress(publish: (progress: number, surface: HTMLElement) => void) {
  const registry = useContext(ScrollRegistry);
  const track = useRef<HTMLElement>(null);
  const frame = useRef<HTMLElement>(null);
  const callback = useRef(publish);
  useEffect(() => { callback.current = publish; }, [publish]);
  useEffect(() => {
    if (!registry || !track.current || !frame.current) return;
    let last = -1;
    const surface = frame.current;
    const scene: Subscriber = {
      track: track.current, frame: surface, pacing:"scene",
      publish(progress) {
        if (progress === last) return;
        last = progress;
        callback.current(progress,surface);
      },
    };
    registry.add(scene);
    return () => { registry.delete(scene); };
  }, [registry]);
  return { track, frame };
}

