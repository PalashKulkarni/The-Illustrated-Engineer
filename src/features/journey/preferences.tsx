"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { exhibitOrder } from "../../content/work";
import type { AnalyticsConfig } from "../../lib/analytics/config";
import { analyticsEligible, googleTag } from "../../lib/analytics/google-tag";
import { contactTypes, projectEvent } from "../../lib/analytics/events";
import { journeyMilestones } from "../../lib/analytics/milestones";
import styles from "./preferences.module.css";

type Consent = "accept" | "decline";
const consentKey="illustrated-analytics";
const soundKey="illustrated-sound";
const preferenceEvent="illustrated-preference-change";
const temporary=new Map<string,string>();
const Sound = createContext(false);
const Analytics = createContext<ReturnType<typeof journeyMilestones> | undefined>(undefined);

function subscribe(callback:()=>void) {
  window.addEventListener(preferenceEvent,callback);
  window.addEventListener("storage",callback);
  return ()=>{
    window.removeEventListener(preferenceEvent,callback);
    window.removeEventListener("storage",callback);
  };
}

function read(key:string) {
  try { return localStorage.getItem(key); }
  catch { return temporary.get(key) ?? null; }
}

function store(key:string,value:string) {
  try { localStorage.setItem(key,value); }
  catch { temporary.set(key,value); }
  window.dispatchEvent(new Event(preferenceEvent));
}

const noPreference=()=>null;
const subscribeOnce=()=>()=>{};
const browserReady=()=>true;
const serverReady=()=>false;

type Settings = {
  eligible:boolean;
  consent:string | null;
  sound:boolean;
  choose:(choice:Consent)=>void;
  toggleSound:()=>void;
};
const SettingsContext=createContext<Settings | undefined>(undefined);

export const useSound = () => useContext(Sound);
export const useJourneyAnalytics = () => useContext(Analytics);

export function JourneyPreferences({config,children}:{config:AnalyticsConfig;children:ReactNode}) {
  const consent=useSyncExternalStore(subscribe,()=>read(consentKey),noPreference);
  const sound=useSyncExternalStore(subscribe,()=>read(soundKey),noPreference)==="on";
  const mounted=useSyncExternalStore(subscribeOnce,browserReady,serverReady);
  const eligible=mounted && analyticsEligible(config,window.location);
  const tracking=eligible && consent==="accept";
  const tracker=useMemo(()=>{
    const transport=googleTag(config);
    return {transport,milestones:journeyMilestones(transport.send)};
  },[config]);

  useEffect(()=>{
    if (!tracking) return;
    tracker.transport.grant();
    tracker.milestones.setActive(true);

    function linked(event:MouseEvent) {
      if (!(event.target instanceof Element) || event.defaultPrevented) return;
      const link=event.target.closest("a");
      if (!link) return;
      const project=exhibitOrder.find(id=>id===link.dataset.projectSource);
      const contact=contactTypes.find(type=>type===link.dataset.contact);
      if (project) tracker.transport.send(projectEvent("project_source_clicked",project));
      if (contact) tracker.transport.send({name:"contact_clicked",params:{contact_type:contact}});
    }

    function toggled(event:Event) {
      const disclosure=event.target;
      if (!(disclosure instanceof HTMLDetailsElement) || !disclosure.open) return;
      const project=exhibitOrder.find(id=>id===disclosure.dataset.projectDetails);
      if (project) tracker.milestones.detailsOpened(project);
    }

    function middleClick(event:MouseEvent) {
      if (event.button===1) linked(event);
    }

    document.addEventListener("click",linked);
    document.addEventListener("auxclick",middleClick);
    document.addEventListener("toggle",toggled,true);
    return ()=>{
      tracker.milestones.setActive(false);
      tracker.transport.deny();
      document.removeEventListener("click",linked);
      document.removeEventListener("auxclick",middleClick);
      document.removeEventListener("toggle",toggled,true);
    };
  },[tracker,tracking]);

  function choose(choice:Consent) {
    if (choice==="decline") {
      tracker.milestones.setActive(false);
      tracker.transport.deny();
    }
    store(consentKey,choice);
  }

  function toggleSound() {
    const next=!sound;
    store(soundKey,next ? "on" : "off");
    if (next) tracker.transport.send({name:"audio_enabled"});
  }

  return <Sound.Provider value={sound}>
    <Analytics.Provider value={tracking ? tracker.milestones : undefined}>
      <SettingsContext.Provider value={{eligible,consent,sound,choose,toggleSound}}>
        {children}
        {eligible && consent===null && <aside className={styles.notice} aria-label="Analytics privacy">
          <p>Optional Google Analytics helps me see which parts of the journey people visit.</p>
          <AnalyticsChoices choose={choose} />
        </aside>}
      </SettingsContext.Provider>
    </Analytics.Provider>
  </Sound.Provider>;
}

function AnalyticsChoices({choose}:{choose:(choice:Consent)=>void}) {
  return <div className={styles.choices}>
    <button type="button" onClick={()=>choose("accept")}>Accept analytics</button>
    <button type="button" onClick={()=>choose("decline")}>Decline analytics</button>
  </div>;
}

export function PreferencesMenu() {
  const settings=useContext(SettingsContext);
  if (!settings) return null;
  return <details className={styles.preferences} data-journey-preferences>
    <summary>Preferences</summary>
    <div className={styles.panel}>
      <p>Character dialogue starts muted.</p>
      <button type="button" aria-pressed={settings.sound} onClick={settings.toggleSound}>Character audio</button>
      {settings.eligible && <div className={styles.privacy}>
        <p>Optional Google Analytics uses cookies to count visits and interactions with this journey. Please choose whether to share this data. Your choice leaves the entire portfolio available.</p>
        <p role="status">Analytics {settings.consent==="accept" ? "on" : "off"}</p>
        <AnalyticsChoices choose={settings.choose} />
      </div>}
    </div>
  </details>;
}
