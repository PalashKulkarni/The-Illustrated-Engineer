import type { RefObject } from "react";
import styles from "./work.module.css";

import { countdownSeconds, impact, forceLabel, impactFrame, impactThreshold, peakSpeed, track } from "./ride-data";

export default function Ride({beat,tick,road}:{beat:number;tick:number;road:RefObject<SVGGElement|null>}) {
  const frame=beat===0?1:beat===1?tick:beat===2?impactFrame:track.length-1;
  const row=track[frame];
  const force=forceLabel(row.force);
  const status=beat===4?"Simulated SOS sent":beat===3?"Rider confirmation window":beat===2?"Suspected impact":"Ride in progress";
  return <div className={styles.rideStory} data-incident={beat>=2||undefined}>
    <svg className={styles.road} viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ride-horizon" x2="0" y2="1">
          <stop stopColor="#142339"/><stop offset=".47" stopColor="#7b90a7"/><stop offset=".86" stopColor="#e9ac89"/><stop offset="1" stopColor="#ffd9a1"/>
        </linearGradient>
        <linearGradient id="asphalt" x2="0" y2="1"><stop stopColor="#66646b"/><stop offset=".38" stopColor="#414451"/><stop offset="1" stopColor="#1b202c"/></linearGradient>
        <radialGradient id="dusk"><stop stopColor="#ffebbb" stopOpacity=".78"/><stop offset="1" stopColor="#ffc88a" stopOpacity="0"/></radialGradient>
        <path id="fir" d="M0 0v-54M0-63l-8 21 4-1-9 16 6-2-12 18 17-4v15h4v-15l17 4-12-18 6 2-9-16 4 1Z"/>
        <g id="mirror" stroke="#0e141e" strokeWidth="7">
          <path d="M278 554L172 433 118 414" fill="none"/>
          <path d="M54 375Q92 373 168 393L184 430Q112 434 67 409Z" fill="#708396"/>
          <path d="M65 395L94 388 128 409 149 401 174 424Q88 421 72 405Z" fill="#334252" stroke="none"/>
        </g>
      </defs>
      <path d="M0 0H1000V280H0Z" fill="url(#ride-horizon)"/>
      <ellipse cx="609" cy="190" rx="237" ry="127" fill="url(#dusk)"/>
      <circle cx="609" cy="188" r="24" fill="#ffe1ae"/>
      <path d="M112 128l241 14-137 2zm374 35 224 9-153 2zm146-42 230-9-136 12Z" fill="#ffdbb8" opacity=".32"/>
      <g className={styles.ridge}>
        <path d="M-30 146L91 160 197 124 249 159 274 154 357 199 411 180 499 217 543 202 589 214 685 161 713 169 795 128 880 170 1030 99V295H-30Z" fill="#737887"/>
        <path d="M91 160l106-36 52 35-46-17 10 16-43-13zm497 54 97-53 28 8-29 3-19 19 9-15zm125-45 82-41 52 26-48-12-13 17 1-15Z" fill="#e6c4b2" opacity=".72"/>
        <path d="M-25 170L84 146 214 193 290 174 372 218 409 209 500 242 634 213 709 188 737 194 899 139 1040 175V286H-25Z" fill="#525d70"/>
      </g>
      <g className={styles.foothills}>
        <path d="M-30 140Q88 156 199 213T491 253L651 227Q798 167 1040 149V340H-30Z" fill="#364658"/>
        {Array.from({length:66},(_,i)=>{
          const x=i*17-35, depth=Math.abs(x-500)/500;
          return <use key={i} href="#fir" fill="#263645" transform={`translate(${x} ${262-depth*64+Math.sin(i)*7}) scale(${.15+depth*(.55+.3*Math.sin(i*7))})`}/>;
        })}
      </g>
      <path d="M0 214L490 253H510L1000 215V540H0Z" fill="#202e37"/>
      <path d="M0 332L488 253H512L1000 327V540H0Z" fill="#41464a"/>
      <path d="M489 253H511L944 540H56Z" fill="url(#asphalt)"/>
      <path d="M483 253L28 540H54L489 253M517 253L972 540H946L511 253" fill="#aaa195"/>
      <path d="M490 253L80 540H89L491 253M510 253L920 540H911L509 253" fill="#e0d9c9"/>
      <path d="M0 316L479 253 0 328M1000 316L521 253 1000 328" fill="#93929a"/>
      <path d="M0 319L479 253M1000 319L521 253" stroke="#ffdaad" strokeWidth="1.5"/>
      <g ref={road}>{Array.from({length:8},(_,i)=>{
        const d=(i/8)**2;
        return <path key={i} data-mark={i/8} d="M-1.6 0H1.6L3 37H-3Z" fill="#e8dcb8" transform={`translate(500 ${253+d*372}) scale(${.07+1.42*d})`}/>;
      })}
      {[-1,1].flatMap(side=>[.14,.35,.56,.77,.93].map(seed=><path key={side+":"+seed}
        data-post={seed} data-side={side} d="M-2 0H3V-25H-2Z M-2-18H3" fill="#b1a797" stroke="#beb09a" strokeWidth="1"
        transform={`translate(${500+side*(19+seed*seed*600)} ${253+seed*seed*372}) scale(${.07+seed*seed*1.42})`}/>))}</g>
      <use href="#mirror"/><use href="#mirror" transform="translate(1000) scale(-1 1)"/>
      <path d="M0 478Q129 444 224 460L315 540H0ZM1000 478Q871 444 776 460L685 540H1000Z" fill="#0d1219" stroke="#626b75" strokeWidth="3"/>
      <path d="M292 540Q320 420 405 438H595Q680 420 708 540Z" fill="#0b1117" stroke="#4b5866" strokeWidth="3"/>
    </svg>
    <p className={styles.rideLabel}>SIMULATED RIDE · FICTIONAL TELEMETRY</p>
    <div className={styles.telemetryHud}>
      <svg viewBox="0 0 140 80" className={styles.gauge} aria-hidden="true">
        <path d="M8 72A62 62 0 0 1 132 72" fill="none" stroke="#3c505f" strokeWidth="6"/>
        <path d="M8 72A62 62 0 0 1 132 72" fill="none" stroke={beat===2?"#ffa297":"#9ee5da"} strokeWidth="6" pathLength="100" strokeDasharray={100*row.speed/peakSpeed+" 100"}/>
      </svg>
      <div className={styles.speed}><strong data-speed={row.speed}>{String(row.speed).padStart(2,"0")}</strong><span>KM/H</span></div>
      <div className={styles.telemetry}>
        <span>NET ACCEL.</span><strong>{force}</strong>
        <span>ROTATION</span><strong>{row.turn.toFixed(2)} rad/s</strong>
      </div>
    </div>
    <div className={styles.rideAlert} aria-hidden={beat<2||undefined} data-ride-status={status}>
      <p>{status}</p>
      {beat===2 && <strong>{force} <span>above the {impactThreshold.toFixed(1)} g threshold</span></strong>}
      {beat===3 && <strong data-countdown={tick}>{tick} s <span>remaining in the scenario</span></strong>}
      {beat===4 && <strong>Scenario complete <span>{forceLabel(impact.force)} impact · {countdownSeconds} s elapsed</span></strong>}
    </div>
  </div>;
}
