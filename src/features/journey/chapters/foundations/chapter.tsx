import { foundations } from "../../../../content/illustrated";
import { Narrator } from "../../character/narrator";
import styles from "../../illustrated.module.css";

export function FoundationsChapter() {
  return <section className={styles.foundation} id="foundations" aria-labelledby="foundations-title">
    <p className={styles.chapterLabel}>Education</p>
    <h2 id="foundations-title">The <em>Foundations.</em></h2>
    <div className={styles.education}>
      <div className={styles.schoolDates}>
        <time>{foundations.startYear}</time>
        <svg viewBox="0 0 320 24" preserveAspectRatio="none" aria-hidden="true">
          <path d="M5 12H82" stroke="currentColor" strokeWidth="2"/>
          <path d="M82 12H315" stroke="#a4acbd" strokeDasharray="4 5"/>
          {[5,82,160,238,315].map(x=><circle key={x} cx={x} cy="12" r="4"
            fill={x<=82?"currentColor":"#222325"} stroke="currentColor" strokeWidth="1.5"/>)}
        </svg>
        <span><time>{foundations.endYear}</time> expected</span>
      </div>
      <h3>{foundations.institution}</h3>
      <p className={styles.degree}>{foundations.degree}</p>
      <p className={styles.foundationVoice}>{foundations.perspective}</p>
      <dl className={styles.academicRecord}>
        <div>
          <dt>First-year CGPA</dt>
          <dd>{foundations.firstYearCgpa}</dd>
        </div>
      </dl>
      <div className={styles.interests}>
        <p>Areas of interest</p>
        <ul>{foundations.interests.map(topic=><li key={topic}>{topic}</li>)}</ul>
      </div>
    </div>
    <Narrator scene="foundations" />
  </section>;
}
