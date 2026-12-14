import { publicSite } from "../../config/site";

export type AnalyticsConfig =
  | { mode:"off" }
  | { mode:"mock" | "production"; measurementId:string; pageUrl:string };

export function analyticsConfig(route:string, env:NodeJS.ProcessEnv=process.env):AnalyticsConfig {
  if (route!=="/") return {mode:"off"};
  const hosted=env.VERCEL==="1" || Boolean(env.VERCEL_ENV);
  if (!hosted && env.JOURNEY_ANALYTICS_TEST_MODE==="1") {
    return {mode:"mock",measurementId:"G-LOCALTEST0",pageUrl:publicSite.url};
  }
  const measurementId=env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (env.VERCEL_ENV==="production" && measurementId && /^G-[A-Z0-9]{7,16}$/.test(measurementId)) {
    return {mode:"production",measurementId,pageUrl:publicSite.url};
  }
  return {mode:"off"};
}
