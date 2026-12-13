import { Montage } from "./montage";
import { chapterById } from "../../../../content/chapters";
import { exhibitOrder, exhibitionIntro, exhibits } from "../../../../content/work";
import { Narrator } from "../../character/narrator";
import { ScrollScene } from "./scroll-scene";
import { SceneReadout } from "./scene-readout";
import styles from "./work.module.css";

export function WorkChapter() {
  return <section id="work" className={styles.work} aria-labelledby="work-title">
    <header className={styles.opening}>
      <div className={styles.openingCopy}>
        <p className={styles.kicker}>0{chapterById.work.number} <span>—</span> {chapterById.work.name}</p>
        <h2 id="work-title">Ideas are only<br /><em>the beginning.</em></h2>
        <p className={styles.lede}>{exhibitionIntro.lead}</p>
        <p className={styles.openingContext}>{exhibitionIntro.context}</p>
      </div>
      <Narrator scene="work" />
      <Montage />
    </header>
    {exhibitOrder.map(id=>{
      const exhibit = exhibits[id];
      return <article key={id} id={id} data-exhibit={id} className={styles.exhibit} aria-labelledby={id+"-title"}>
        <div className={styles.exhibitHeader}>
          <p className={styles.kicker}>{exhibit.index} <span>—</span> {exhibit.medium}</p>
          <h3 id={id+"-title"}>{exhibit.name}</h3>
          <p className={styles.context}>{exhibit.context}</p>
        </div>
        <div className={styles.exhibitCopy}>
          <p className={styles.thesis}>{exhibit.heading}</p>
          <p>{exhibit.description}</p>
          {"source" in exhibit && <a className={styles.source} data-project-source={id} href={exhibit.source}>Source on GitHub <span aria-hidden="true">↗</span></a>}
        </div>
        <div className={styles.installation}>
          <ScrollScene id={id}/>
        </div>
        <SceneReadout id={id}/>
        <details className={styles.underHood} data-project-details={id}>
          <summary>Under the hood</summary>
          <div className={styles.caseStudy}>
            <ul className={styles.architecture} aria-label={exhibit.name+" architecture"}>
              {exhibit.architecture.map(line=><li key={line}>{line}</li>)}
            </ul>
            <div><p className={styles.stack}>{exhibit.stack}</p>{exhibit.notes.map(note=><p key={note}>{note}</p>)}
              {exhibit.evidence.length>0 && <ul className={styles.references}>{exhibit.evidence.map(source=><li key={source.href}><a href={source.href}>{source.label} ↗</a></li>)}</ul>}
            </div>
          </div>
        </details>
      </article>;
    })}
  </section>;
}
