import type { AnalyticsConfig } from "./config";
import type { JourneyEvent } from "./events";

type ReadyConfig = Exclude<AnalyticsConfig,{mode:"off"}>;
type TagValue = string | number | boolean;
type Parameters = Record<string,TagValue>;
type Command =
  | ["js",Date]
  | ["set",Parameters]
  | ["config",string,Parameters]
  | ["consent","default" | "update",Parameters]
  | ["event",string,Parameters];

type TagWindow = Window & {dataLayer?: IArguments[]; gtag?:(...args:Command)=>void};

const consentDefaults={
  ad_storage:"denied",
  ad_user_data:"denied",
  ad_personalization:"denied",
  analytics_storage:"denied",
};

export function analyticsEligible(config:AnalyticsConfig, location:Pick<Location,"hostname"|"pathname"|"protocol">) {
  if (config.mode==="off") return false;
  if (config.mode==="mock") return location.pathname==="/" && ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  return location.protocol==="https:" && location.hostname===new URL(config.pageUrl).hostname && location.pathname==="/";
}

export function googleTag(config:AnalyticsConfig) {
  let granted=false, initialized=false;
  let script:HTMLScriptElement|undefined;
  const waiting:JourneyEvent[]=[];
  const tag=()=> (window as TagWindow).gtag;
  const disable=(id:string,disabled:boolean)=>Reflect.set(window,`ga-disable-${id}`,disabled);

  function pageReferrer() {
    try {
      const referrer=new URL(document.referrer);
      return ["http:","https:"].includes(referrer.protocol) ? referrer.origin+"/" : "";
    } catch { return ""; }
  }

  function send(event:JourneyEvent) {
    if (!granted || config.mode==="off") return;
    if (initialized) tag()?.("event",event.name,event.params ?? {});
    else if (script && waiting.length<40) waiting.push(event);
  }

  function prepareTag() {
    const host=window as TagWindow;
    host.dataLayer ??= [];
    host.gtag ??= function (...args:Command) {
      // The Google API expects the original arguments object in the data layer.
      if (args.length) {
        // eslint-disable-next-line prefer-rest-params -- Match Google's documented tag bootstrap.
        host.dataLayer?.push(arguments);
      }
    };
    host.gtag("consent","default",consentDefaults);
  }

  function initialize(settings:ReadyConfig) {
    if (!granted || initialized) return;
    const command=tag();
    if (!command) return;
    const page={page_location:settings.pageUrl,page_referrer:pageReferrer(),page_title:"The Illustrated Engineer"};
    command("consent","update",{analytics_storage:"granted"});
    command("js",new Date());
    command("set",page);
    command("config",settings.measurementId,{
      ...page,
      send_page_view:false,
      allow_google_signals:false,
      allow_ad_personalization_signals:false,
      cookie_domain:"none",
      url_passthrough:false,
    });
    initialized=true;
    command("event","page_view",page);
    for (const event of waiting.splice(0)) send(event);
  }

  function grant() {
    if (granted || config.mode==="off" || !analyticsEligible(config,window.location)) return;
    granted=true;
    disable(config.measurementId,false);
    if (initialized) {
      tag()?.("consent","update",{analytics_storage:"granted"});
      return;
    }
    prepareTag();
    if (config.mode==="mock") {
      initialize(config);
      return;
    }
    const element=document.createElement("script");
    script=element;
    element.async=true;
    element.referrerPolicy="no-referrer";
    element.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(config.measurementId);
    element.onload=()=>{
      if (script===element) initialize(config);
    };
    element.onerror=()=>{
      if (script!==element) return;
      element.remove();
      script=undefined;
      waiting.length=0;
    };
    document.head.append(element);
  }

  function deny() {
    if (config.mode==="off" || !granted) return;
    granted=false;
    waiting.length=0;
    disable(config.measurementId,true);
    if (initialized) tag()?.("consent","update",consentDefaults);
    else {
      if (script) script.onload=script.onerror=null;
      script?.remove();
      script=undefined;
    }
    if (config.mode==="production") {
      const property=config.measurementId.slice(2);
      for (const name of ["_ga","_ga_"+property]) document.cookie=name+"=; Max-Age=0; Path=/; SameSite=Lax; Secure";
    }
  }

  return {send,grant,deny};
}
