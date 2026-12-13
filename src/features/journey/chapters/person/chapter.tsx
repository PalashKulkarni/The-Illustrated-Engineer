import { identity } from "../../../../content/illustrated";
import { Narrator } from "../../character/narrator";
import styles from "../../illustrated.module.css";
import { OpeningJourney } from "./opening-journey";

export function PersonChapter() {
  return <section className={styles.hero} id="person" tabIndex={-1} aria-labelledby="person-name">
    <p className={styles.role}>{identity.role}</p>
    <h1 id="person-name" aria-label={identity.name}>{identity.name.split(" ").map((word,i) => <span key={word} className={i ? styles.surname : undefined}>{word}</span>)}</h1>
    <OpeningJourney />
    <div className={styles.intro}>
      <p><span className={styles.hello}>{identity.introduction.lead}</span>{" "}
        <span className={styles.introDetail}>{identity.introduction.detail}</span></p>
    </div>
    <Narrator scene="person" />
  </section>;
}
