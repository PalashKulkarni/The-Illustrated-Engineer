import { useId } from "react";
import { histories, warmup, type Scenario } from "./market-fixtures";
import { ruleWeights, scoreMarket, type MarketBar } from "./quant-score";
import styles from "./work.module.css";

const labels:Record<string,string>={
  momentum:"Momentum",mean_reversion:"Mean reversion",volatility:"Volatility",
  sentiment:"Tape sentiment",risk_manager:"Risk",portfolio_allocation:"Allocation",
  macro:"Macro proxy",forecasting:"Forecast proxy",
};
const decisions:Record<Scenario,Map<number,ReturnType<typeof scoreMarket>>>={trend:new Map(),volatile:new Map()};

function evaluate(scenario:Scenario,index:number) {
  if(index+1<warmup) return;
  const cache=decisions[scenario];
  const known=cache.get(index);
  if(known) return known;
  const result=scoreMarket("DEMO",histories[scenario].slice(0,index+1));
  cache.set(index,result);
  return result;
}

export default function Quantum({beat,tick}:{beat:number;tick:number}) {
  const scenario=beat===4?"volatile":"trend";
  const history=histories[scenario];
  const index=Math.max(0,Math.min(history.length-1,tick));
  const decision=evaluate(scenario,index);
  const selected=history[index];
  const visibleBars=history.slice(Math.max(0,index-47),index+1);
  const change=(selected.close/history[Math.max(0,index-1)].close-1)*100;
  const scores=decision?Object.values(decision.actionScores).sort((a,b)=>b-a):[];
  const share=decision?100*scores[0]/scores.reduce((a,b)=>a+b,0):0;
  const comparison=beat===3 && index===121 ? histories.volatile.slice(38,86)
    :beat===4 && index===85 ? histories.trend.slice(74,122):undefined;
  return <div className={styles.marketStory} data-scenario={scenario} data-session={index+1}>
    <div className={styles.marketChart}>
      <p className={styles.micro}>SYNTHETIC OHLCV · {beat===4?"VOLATILE TAPE":"TRENDING TAPE"}</p>
      <div className={styles.quote}><strong>{selected.close.toFixed(2)}</strong><span>SESSION {selected.timestamp} · {change>=0?"+":""}{change.toFixed(2)}%</span></div>
      <Candles bars={visibleBars} comparison={comparison} />
      {decision ? <dl className={styles.indicators}>
        <div><dt>1-bar RSI proxy</dt><dd>{decision.latest.rsi?.toFixed(1)}</dd></div>
        <div><dt>EMA 20</dt><dd>{decision.latest.ema20?.toFixed(2)}</dd></div>
        <div><dt>VWAP · to date</dt><dd>{decision.latest.vwap?.toFixed(2)}</dd></div>
      </dl> : <p className={styles.micro}>Warm-up · {index+1}/{warmup} sessions</p>}
    </div>
    <div className={styles.signal}>
      <div className={styles.waitingSignal} aria-hidden={beat>=2||undefined}><span className={styles.micro}>HISTORICAL INPUT</span><p>{beat===0?"Building the historical window":"The window is ready"}</p></div>
        {decision && <div className={styles.weighted} aria-hidden={beat<2||undefined}>
          <p className={styles.micro}>WEIGHTED STRATEGY CONTRIBUTIONS</p>
          <div className={styles.signalTitle} aria-hidden={beat<3||undefined}><strong data-signal={beat>=3?decision.action:undefined}>{decision.action}</strong><span>{share.toFixed(0)}% of points · {scores[0]-scores[1]<.2?"narrow lead":decision.regime.replaceAll("_"," ")}</span></div>
          <dl className={styles.scores} aria-label="Weighted action scores">{Object.entries(decision.actionScores).map(([action,score])=><div key={action}><dt>{action}</dt><dd data-score={action}>{score.toFixed(2)}</dd></div>)}</dl>
          <ul className={styles.votes}>{decision.agents.map(agent=>{
            const weight=ruleWeights[agent.agent]??1;
            const contribution=agent.confidence*weight;
            return <li key={agent.agent} title={`${agent.confidence.toFixed(2)} × ${weight.toFixed(2)} = ${contribution.toFixed(2)}`}>
              <span>{labels[agent.agent]}</span><i data-vote={agent.action} style={{width:`${contribution*55}%`}}/><b>{contribution.toFixed(2)} {agent.action}</b>
            </li>;
          })}</ul>
          <p className={styles.ruleExplanation} aria-hidden={beat<3||undefined}>{history[index-1].close.toFixed(2)} → {selected.close.toFixed(2)} drives the one-bar proxy. Score share measures rule agreement, not trade probability.</p>
        </div>}
    </div>
  </div>;
}

function Candles({bars,comparison}:{bars:MarketBar[];comparison?:MarketBar[]}) {
  const mask=useId();
  // One fixed scale for both synthetic histories. Overlay the other frozen
  // window only during the handoff. It never enters the active calculation.
  const high=150,low=80;
  const y=(value:number)=>24+(high-value)/Math.max(.01,high-low)*282;
  const spacing=12.4;
  return <svg className={styles.candles} viewBox="0 0 656 330" role="img" aria-label={"Synthetic candlesticks ending at session "+bars.at(-1)?.timestamp}>
    <defs><clipPath id={mask}><rect x="8" y="13" width="585" height="302"/></clipPath></defs>
    {[24,94.5,165,235.5,306].map((line,i)=><g key={line}><path d={"M8 "+line+"H592"} className={styles.chartRule}/><text x="600" y={line+4}>{(high-(high-low)*i/4).toFixed(1)}</text></g>)}
    <path className={styles.candleCursor} d="M581 13V315" />
    {comparison && <g className={styles.comparison}>
      <text x="16" y="18">{comparison.at(-1)?.timestamp==="86"?"Volatile · 86":"Trend · 122"} in gold</text>
      {comparison.map((bar,i)=>{
        const x=581-(comparison.length-1-i)*spacing;
        return <path key={bar.timestamp} d={`M${x} ${y(bar.high)}V${y(bar.low)} M${x-3} ${y(bar.close)}h6`}/>;
      })}
    </g>}
    <g clipPath={`url(#${mask})`}><g className={styles.candleTape}>{bars.map(bar=>{
      const x=581+(Number(bar.timestamp)-1)*spacing;
      return <g key={bar.timestamp} data-up={bar.close>=bar.open||undefined}><line x1={x} x2={x} y1={y(bar.high)} y2={y(bar.low)}/><rect x={x-spacing*.33} y={Math.min(y(bar.open),y(bar.close))} width={spacing*.66} height={Math.max(1.65,Math.abs(y(bar.open)-y(bar.close)))}/></g>;
    })}</g></g>
  </svg>;
}
