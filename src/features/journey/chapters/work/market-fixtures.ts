import type { MarketBar } from "./quant-score";

export type Scenario = "trend" | "volatile";

function makeHistory(scenario:Scenario):MarketBar[] {
  let close = 100;
  return Array.from({length:132},(_,i)=>{
    const open=close;
    const drift=scenario==="trend"
      ? .28 + Math.sin(i*.41)*.79 + Math.sin(i*.11)*.42
      : Math.sin(i*.50)*3.6 + Math.cos(i*1.31)*2.3 - Math.sin(i*.15)*.8;
    close=Math.round((open+drift)*100)/100;
    const wick=scenario==="trend"?.4:1.2;
    return {
      timestamp:String(i+1),open,close,
      high:Math.max(open,close)+wick*(1+Math.sin(i*.41)*.55),
      low:Math.min(open,close)-wick*(1+Math.cos(i*.29)*.55),
      volume:Math.round(1150+270*Math.sin(i*.74)+Math.abs(drift)*400),
    };
  });
}

export const histories = {trend:makeHistory("trend"),volatile:makeHistory("volatile")};
export const warmup = 61;
export const initialBar = 95;
