import { exhibitDialogue } from "../../../../content/illustrated-dialogue";
import { Narrator } from "../../character/narrator";
import styles from "./work.module.css";

export default function Studio({beat,guide}:{beat:number;guide:boolean}) {
  const example=exhibitDialogue.illustrated[1];
  return <div className={styles.editorialStory} data-surface={beat===3?"blue":beat===1||beat===2?"graphite":"ivory"}>
    <div className={styles.editorialComposition}>
      <div className={styles.spotlight} aria-hidden="true" />
      <div className={styles.editorialType}>
        <p className={styles.micro}>The Illustrated Engineer</p>
        <p className={styles.editorialName}><span>A more</span> <em><span>human</span> portfolio.</em></p>
      </div>
      <div className={styles.editorialActor}>
        <Narrator scene="illustrated" enabled={guide} completeInScene/>
      </div>
      <div className={styles.editorialCue} aria-hidden={beat!==3||undefined}>
        <p className={styles.micro}>From the performance</p>
        {example && <p>“{example.text}”</p>}
      </div>
    </div>
  </div>;
}
