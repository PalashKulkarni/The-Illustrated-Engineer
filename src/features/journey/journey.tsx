import { MotionDirector } from "./character/motion-director";
import styles from "./illustrated.module.css";
import { WorkChapter } from "./chapters/work/chapter";
import { ScrollExhibition } from "./motion/scroll-progress";
import { ContributionsChapter } from "./chapters/contributions/chapter";
import { SolverChapter } from "./chapters/problem-solver/chapter";
import { EndingChapter } from "./chapters/ending/chapter";
import { EditorialJoin } from "./editorial-join";
import { PersonChapter } from "./chapters/person/chapter";
import { FoundationsChapter } from "./chapters/foundations/chapter";
import { JourneyPreferences } from "./preferences";
import type { AnalyticsConfig } from "../../lib/analytics/config";
import { ScrollGuidance } from "./scroll-guidance";

export function Journey({ analytics }: { analytics:AnalyticsConfig }) {
  return <div className={styles.page}>
    {/* Run before any scrollable markup. Keep back and forward traversal native. */}
    <script dangerouslySetInnerHTML={{__html:`
      if (performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
        if (!location.hash) history.scrollRestoration = "manual";
        // A fragment can inherit manual restoration from the previous entry.
        // Resolve it once, after parsing and before the first frame.
        const place = () => requestAnimationFrame(() => {
          if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
          else if (scrollY) scrollTo(0, 0);
        });
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", place, {once:true});
        else place();
      }
    `}} />
    <a href="#person" className={styles.skip}>Skip to introduction</a>
    <JourneyPreferences config={analytics}>
    <MotionDirector>
      <ScrollGuidance />
      <main>
        <ScrollExhibition>
          <PersonChapter />
          <EditorialJoin kind="study" />
          <FoundationsChapter />
          <EditorialJoin kind="work" />
          <WorkChapter />
          <ContributionsChapter />
          <SolverChapter />
          <EndingChapter />
        </ScrollExhibition>
      </main>
    </MotionDirector>
    </JourneyPreferences>
  </div>;
}
