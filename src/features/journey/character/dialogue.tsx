import type { DialogueCue } from "../../../content/illustrated-dialogue";
import styles from "../illustrated.module.css";

export function Dialogue({cue, transcript}: {cue?: DialogueCue; transcript: readonly DialogueCue[]}) {
  return <>
    <p className={styles.dialogueTranscript} data-transcript="">{transcript.map(line=>line.text).join(" ")}</p>
    {transcript.map(line=><div className={styles.dialogue} key={line.id} data-cue={line.id}
      data-anchor={line.anchor} data-tone={line.tone} data-visible={cue?.id===line.id || undefined} aria-hidden="true">
      {line.text}
    </div>)}
  </>;
}
