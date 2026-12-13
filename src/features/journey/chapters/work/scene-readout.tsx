import type { ExhibitId } from "../../../../content/work";
import { exhibitDialogue } from "../../../../content/illustrated-dialogue";
import { impact, impactThreshold, forceLabel, peakSpeed, countdownSeconds } from "./ride-data";
import { naan, projectedPrice, baseline, draft, money, projection, ticket } from "./restaurant-data";
import { histories } from "./market-fixtures";
import { scoreMarket } from "./quant-score";
import { beats } from "./scene-state";
import styles from "./work.module.css";

const trends=scoreMarket("DEMO",histories.trend.slice(0,122));
const volatile=scoreMarket("DEMO",histories.volatile);

const examples={
  restaurant:`The draft totals ${money(draft.total)} with sample GST. The accepted lassi makes the ticket ${money(ticket.total)}, including ${money(ticket.tax)} tax. Changing the naan price from ${money(naan.price)} to ${money(projectedPrice)} changes the illustrative contribution from ${money(baseline.estimate)} to ${money(projection.estimate)}, with ${projection.quantity} estimated units.`,
  rescuel:`The ride reaches ${peakSpeed} km/h. A ${forceLabel(impact.force)} reading crosses the ${impactThreshold} g example threshold. The vehicle stops and the fictional ${countdownSeconds}-second window ends in a simulated SOS. The example has no external dispatch.`,
  quantumtrade:`At trending session 122 the weighted rules select ${trends.action}. At volatile session 132 they select ${volatile.action}. Each result uses only data available by the selected session. These outputs describe synthetic fixtures.`,
  illustrated:"The finished composition brings the typography, transparent performance and timed dialogue together.",
};
export function SceneReadout({id}:{id:ExhibitId}){
  return <details id={id+"-notes"} className={styles.sequence}>
    <summary>Sequence and results</summary>
    <ol>{beats[id].map(([label,copy])=><li key={label}><strong>{label}</strong> {copy}</li>)}</ol>
    <p>{examples[id]}</p>
    {exhibitDialogue[id].length>0 && <p><strong>Character transcript</strong> {exhibitDialogue[id].map(cue=>cue.text).join(" ")}</p>}
  </details>;
}
