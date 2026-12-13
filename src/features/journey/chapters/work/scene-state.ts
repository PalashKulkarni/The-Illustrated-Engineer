import type { ExhibitId } from "../../../../content/work";

import { countdownSeconds, impactThreshold } from "./ride-data";
import { sampleTaxPercent } from "./restaurant-data";

export const beats = {
  restaurant: [
    ["The dinner counter","A sample menu anchors the conversation between the diner and the staff."],
    ["An order in plain language","The highlighted phrases correspond to menu items in the example order."],
    ["From words to line items","The scripted parser output resolves two paneer tikka and one butter naan to the sample menu."],
    ["A pairing to consider","Only valid menu items enter the order. In this example the diner accepts a mango lassi."],
    ["A ticket for the kitchen",`The confirmed order prints with ${sampleTaxPercent}% sample GST, rounded to the nearest rupee.`],
    ["Across to the owner","The owner compares volume and contribution. A separate sample of three baskets shows which items sell together."],
    ["A price hypothesis","The original elasticity assumption estimates demand at the new price. The resulting contribution is illustrative."],
  ],
  rescuel: [
    ["A normal ride","A fictional mountain route sets the scene for a simulated ride."],
    ["Monitoring the route","The ride gathers momentum. Sensor values stay below the example impact threshold."],
    ["A suspected impact",`The example acceleration crosses ${impactThreshold} g. The detector marks an incident candidate.`],
    ["Seconds to decide","The vehicle is stopped. The rider has a cancellation window while the scenario advances."],
    ["Simulated SOS","The cancellation window closes. The fictional ride ends here without contacting anyone."],
  ],
  quantumtrade: [
    ["The first candles","Each candle shows one synthetic session. The engine also receives its volume."],
    ["Indicators come into focus","After 61 sessions the rules can compare 60 periods. The RSI proxy uses just the last change."],
    ["Eight rules weigh in","Each rule score is multiplied by its weight and added to the points for its action."],
    ["A signal takes shape","The lead is the difference between the two highest scores. The percentage shows the winner’s share of all points."],
    ["A more volatile tape","A separate synthetic history changes the indicators, the contributions and the possible winning action."],
  ],
  illustrated: [
    ["Inside this page","The type and the illustrated host share the same page."],
    ["A voice on the page","Each line of dialogue follows the performance clock, independent of scrolling."],
    ["A change of light","Graphite moves behind the transparent figure. Look at the edges of the hair and glasses."],
    ["The layers separate","The headline opens up, a line of dialogue sits in the margin and the figure stays on its own plane."],
    ["One editorial experience","The layers reassemble. The visitor can keep reading or move on through ordinary links."],
  ],
} as const satisfies Record<ExhibitId, readonly (readonly [string,string])[]>;

export const edges = {
  restaurant: [0,.13,.26,.40,.55,.72,.86,1],
  rescuel: [0,.20,.47,.57,.88,1],
  quantumtrade: [0,.20,.38,.59,.77,1],
  illustrated: [0,.16,.43,.62,.83,1],
} as const satisfies Record<ExhibitId, readonly number[]>;

export function ease(progress:number, start:number, end:number) {
  const x=Math.max(0,Math.min(1,(progress-start)/(end-start)));
  return x*x*(3-2*x);
}

export function storyProgress(progress:number) {
  return Math.max(0,Math.min(1,(progress-.18)/.82));
}

export function marketPosition(progress:number) {
  if(progress>=.77) return 85+ease(progress,.84,.975)*46;
  if(progress<.20) return 24+progress/.20*36;
  if(progress<.64) return 60+(progress-.20)/.44*42;
  return 102+Math.min(1,(progress-.64)/.075)*19;
}

export function sceneAt(id:ExhibitId, progress:number) {
  const stops:readonly number[]=edges[id];
  const beat=Math.max(0,stops.slice(0,-1).findLastIndex(stop=>progress>=stop));
  const fraction=(progress-stops[beat])/(stops[beat+1]-stops[beat]);
  const tick=id==="quantumtrade"
    ? Math.min(131,Math.floor(marketPosition(progress)+.00001))
    : id==="rescuel" && beat===1
      ? Math.min(4,2+Math.floor(fraction*3))
      : id==="rescuel" && beat===3 ? Math.max(1,countdownSeconds-Math.floor(countdownSeconds*fraction)) : 0;
  return {beat,tick};
}
