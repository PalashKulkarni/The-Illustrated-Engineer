"use client";

import { useEffect, useState } from "react";
import {
  gsSoc2026, githubProfile, historicalActivity, historicalGitHub, refreshSeconds,
  type ContributionCalendar, type GitHubActivity,
} from "../../../../content/contributions";
import { calendarSnapshot } from "../../../../content/contribution-calendar";
import { useEntranceProgress } from "../../motion/scroll-progress";
import { Node, Trace, type Ink } from "./network";
import styles from "./contributions.module.css";

const numbers = new Intl.NumberFormat("en-US");
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle:"medium", timeZone:"UTC" });
const monthFormat = new Intl.DateTimeFormat("en-US", { month:"short", timeZone:"UTC" });
const weekMs = 7 * 86400000;

function Updated({ label, at, checked }: { label: string; at: string; checked: number }) {
  const stale = checked - Date.parse(at) >= refreshSeconds * 1000;
  return <>{label} · {stale ? "cached" : "updated"} <time dateTime={at}>{dateFormat.format(new Date(at))}</time></>;
}

function Calendar({ annual, snapshot }: { annual: ContributionCalendar; snapshot: boolean }) {
  const calendar = useEntranceProgress(.36);
  const firstDay = new Date(annual.from);
  const sunday = firstDay.valueOf() - firstDay.getUTCDay() * 86400000;
  const columns = Math.floor((Date.parse(annual.to) - sunday) / weekMs) + 1;
  const months = new Map<number, string>();
  const weeks = Array.from({ length: columns }, () => [] as typeof annual.days);
  for (const day of annual.days) {
    const date = new Date(day.date);
    const col = Math.floor((date.valueOf() - sunday) / weekMs);
    weeks[col].push(day);
    if (date.getUTCDate() === 1 || day.date === annual.from) months.set(col, monthFormat.format(date));
  }
  const middle = [...months.keys()].reduce((best, col) =>
    Math.abs(col - columns / 2) < Math.abs(best - columns / 2) ? col : best, 0);
  function grid(start: number, end: number) {
    const labels: [number, string][] = [];
    for (const [col, month] of months) {
      if (col >= start && col < end - 1 && col - (labels.at(-1)?.[0] ?? -3) >= 3) labels.push([col, month]);
    }
    return <svg className={styles.calendarGrid} viewBox={`0 0 ${(end-start)*16} 137`} aria-hidden="true">
      {labels.map(([col, month]) => <text key={col} x={(col-start)*16} y="12">{month}</text>)}
      {weeks.slice(start,end).map((days, i) => <g key={i} style={{ "--column": (start+i) / columns } as React.CSSProperties}>
        {days.map(day => <rect key={day.date} x={i * 16} y={24 + 16 * new Date(day.date).getUTCDay()}
          width="13" height="13" rx="2" data-level={day.level}>
          <title>{`${dateFormat.format(new Date(day.date))} · ${numbers.format(day.count)} contributions`}</title>
        </rect>)}
      </g>)}
    </svg>;
  }
  return <figure ref={calendar} className={styles.calendar} aria-labelledby="calendar-summary">
    <figcaption id="calendar-summary">
      <strong>{numbers.format(annual.total)} profile contributions across {numbers.format(annual.activeDays)} active days</strong>
      <span>{snapshot ? "Public profile snapshot · " : "GitHub profile · "}<time dateTime={annual.from}>{dateFormat.format(firstDay)}</time> – <time dateTime={annual.to}>{dateFormat.format(new Date(annual.to))}</time>{snapshot ? "" : " UTC"}</span>
    </figcaption>
    <div className={styles.calendarPanels} style={{ "--left-weeks": `${middle}fr`, "--right-weeks": `${columns-middle}fr` } as React.CSSProperties}>
      {grid(0, middle)}{grid(middle, columns)}
    </div>
    <div className={styles.calendarKey}>
      {annual.from <= "2026-06-15" && annual.to >= "2026-06-18" &&
        <a href="https://github.com/choudharyms/NyayaVanni/pull/424">June 2026 · A GSSoC pull request <span aria-hidden="true">↗</span></a>}
      <div>Less {[0,1,2,3,4].map(level => <i key={level} data-level={level}/>)} More</div>
    </div>
  </figure>;
}

export function ActivityScene() {
  const ref = useEntranceProgress(.13);
  const [{ activity, checked }, setActivity] = useState({ activity: historicalActivity, checked: 0 });
  useEffect(() => {
    if (!ref.current) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void fetch("/api/github/activity", { signal: controller.signal })
        .then(response => response.ok ? response.json() as Promise<GitHubActivity> : historicalActivity)
        .then(activity => setActivity({ activity, checked: Date.now() }), () => {});
    }, { rootMargin:"380px 0px" });
    observer.observe(ref.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, [ref]);

  const { annual, publicTotals } = activity;
  const verifiedRepos = annual?.repositories != null;
  return <section ref={ref} data-thread="activity" id="github-activity" className={styles.activity} aria-labelledby="activity-title">
    <div className={styles.activityLead}>
      <div><p className={styles.eyebrow}>Building in the open</p><h3 id="activity-title">The rhythm of<br/><em>contribution.</em></h3></div>
      <a href={githubProfile}>GitHub profile <span aria-hidden="true">↗</span></a>
    </div>
    <Branches />
    <div className={styles.metrics}>
      <div>
        <dl>
          <div><dt>Pull requests</dt><dd>{numbers.format(publicTotals?.pulls ?? historicalGitHub.pulls)}</dd></div>
          <div><dt>Issues</dt><dd>{numbers.format(publicTotals?.issues ?? historicalGitHub.issues)}</dd></div>
          <div><dt>{publicTotals ? "Stars on non-forks" : "Stars · historical"}</dt><dd>{numbers.format(publicTotals?.stars ?? historicalGitHub.stars)}</dd></div>
        </dl>
        <p>{publicTotals ? <Updated label="Public PRs and issues, all time · Stars on owned public non-forks" at={publicTotals.refreshedAt} checked={checked}/> : "Historical totals · date and star scope unknown"}</p>
      </div>
      <div>
        <dl>
          <div><dt>Repositories contributed to</dt><dd>{numbers.format(annual?.repositories ?? historicalGitHub.repositories)}</dd></div>
        </dl>
        <p>{annual && verifiedRepos ? <Updated label="Public · Past 365 days" at={annual.refreshedAt} checked={checked}/> : "Historical snapshot · preceding 12 months"}</p>
      </div>
    </div>
    <Calendar annual={annual ?? calendarSnapshot} snapshot={!annual} />
  </section>;
}

const activityLanes: Ink[] = ["sage","steel","gold","sage"];
const achievementLanes: Ink[] = ["sage","steel","gold","sage","steel"];

function Branches() {
  return <div className={styles.branches} aria-hidden="true">
    <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
      {activityLanes.map((ink,i) => {
        const x = 125 + 250*i;
        const y = i === 0 || i === 3 ? 52 : 96;
        return <Trace key={x} ink={ink} start={.13+i*.036} end={.58+i*.04}
          d={`M500 0C500 ${y} ${(x+1500)/4} ${y} ${(x+500)/2} ${y}C${(3*x+500)/4} ${y} ${x} ${y} ${x} 149`}/>
      })}
    </svg>
    {activityLanes.map((ink,i) => <Node key={i} x={12.5+25*i} y={93.125} start={.58+i*.04} ink={ink} major/>)}
  </div>;
}

function Convergence() {
  return <div className={styles.convergence} aria-hidden="true">
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
      {achievementLanes.map((ink,i) => {
        const x=100+200*i;
        const y=i%2 ? 65 : 117;
        return <Trace key={i} ink={ink} start={.015+i*.025} end={.5+i*.036}
          d={`M${x} 0C${x} ${y} 500 ${y-24} 500 184`}/>;
      })}
    </svg>
    {achievementLanes.map((ink,i) => <Node key={i} ink={ink} x={10+20*i} y={0} start={i*.025}/>)}
    <Node x={50} y={92} start={.644} ink="gold" major/>
  </div>;
}

export function AchievementScene() {
  const ref = useEntranceProgress(.08);
  const event = gsSoc2026;
  return <section ref={ref} data-thread="achievement" id="gs-soc" className={styles.achievement} aria-labelledby="gs-soc-title">
    <Convergence />
    <h3 className={styles.eyebrow} id="gs-soc-title">{event.name} <span>—</span> {event.year}</h3>
    <div className={styles.achievementCore}>
      <div className={styles.result}>
        <div className={styles.rank} aria-label={`Global rank ${event.rank}`} role="img">
          <span>#</span>{String(event.rank).split("").map((digit,i) => <strong key={i}>{digit}</strong>)}
        </div>
        <p>Among {numbers.format(event.participants)} participants.</p>
        <p><em>{event.standing}</em> — official leaderboard standing.</p>
      </div>
      <dl className={styles.eventMetrics}>
        <div><dt>Merged pull requests</dt><dd>{event.merged}</dd></div>
        <div><dt>Repositories contributed to</dt><dd>{event.repositories}</dd></div>
        <div><dt>Leaderboard score</dt><dd>{numbers.format(event.score)}</dd></div>
        <div><dt>Badges earned</dt><dd>{event.badges}</dd></div>
      </dl>
    </div>
    <a href={event.leaderboard}>2026 leaderboard <span aria-hidden="true">↗</span></a>
  </section>;
}
