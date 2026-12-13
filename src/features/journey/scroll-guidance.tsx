"use client";

import { useEffect, useState } from "react";
import { useActiveVisit } from "./character/motion-director";
import styles from "./illustrated.module.css";

const idleDelay = 6000;
const interactive = "[data-exhibit] :is(button, input, select, summary, a), video[controls], audio[controls], dialog";

export function ScrollGuidance() {
  const { chapter, exhibit } = useActiveVisit();
  const [guidance, setGuidance] = useState<{ tone?: string; opening:boolean }>();

  useEffect(() => {
    let timer: number | undefined;
    let interacting = false;
    let showing = false;
    let due = 0;

    function reveal() {
      timer = undefined;
      const wait = due - performance.now();
      if (wait > 0) {
        timer = window.setTimeout(reveal, wait);
        return;
      }
      const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      showing = remaining > 96;
      if (showing) {
        const background = document.elementFromPoint(innerWidth - 16, innerHeight - 28);
        const region = background?.closest("[data-exhibit], main > section");
        setGuidance({ tone:region?.id, opening:window.scrollY < 8 });
      }
    }

    function restart(delay = idleDelay) {
      if (showing) {
        showing = false;
        setGuidance(undefined);
      }
      if (document.hidden || interacting) {
        window.clearTimeout(timer);
        timer = undefined;
        return;
      }
      due = performance.now() + delay;
      timer ??= window.setTimeout(reveal, delay);
    }

    function activity() { restart(); }
    function press(event: PointerEvent) {
      if (!(event.target instanceof Element) || !event.target.closest(interactive)) return;
      interacting = true;
      restart();
    }
    function release() {
      if (!interacting) return;
      interacting = false;
      restart();
    }
    function key(event: KeyboardEvent) {
      if (event.target instanceof Element && event.target.closest(interactive)) restart();
    }
    function visibility() {
      interacting = false;
      restart();
    }

    restart(window.scrollY < 8 ? 850 : idleDelay);
    window.addEventListener("scroll", activity, { passive:true });
    window.addEventListener("resize", activity, { passive:true });
    window.addEventListener("pointerdown", press, { passive:true });
    window.addEventListener("pointerup", release, { passive:true });
    window.addEventListener("pointercancel", release, { passive:true });
    window.addEventListener("blur", release);
    document.addEventListener("keydown", key);
    document.addEventListener("focusout", activity);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", activity);
      window.removeEventListener("resize", activity);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      document.removeEventListener("keydown", key);
      document.removeEventListener("focusout", activity);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const tone = guidance?.tone ?? exhibit ?? chapter;
  return <div className={styles.guidance} role="img" aria-label="Scroll down to continue"
    data-opening={guidance?.opening || undefined} data-idle={Boolean(guidance) || undefined} data-tone={tone}>
    <svg viewBox="0 0 32 48" fill="none" stroke="currentColor" strokeWidth="1.65"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className={styles.guideMouse}>
        <rect x="7" y="3" width="18" height="27" rx="9"/>
        <path className={styles.guideWheel} strokeWidth="2.8" d="M16 10v5"/>
      </g>
      <g className={styles.guideTouch}>
        <path d="M12 19V7a2 2 0 0 1 4 0v9l1-1c2-1 3 0 4 1 2 0 4 1 4 3v4a9 9 0 0 1-9 8h-1a7 7 0 0 1-6-4l-4-7a2 2 0 0 1 3-2l4 4"/>
      </g>
      <path className={styles.guideArrow} d="m10 33 6 5 6-5m-12 6 6 5 6-5"/>
    </svg>
  </div>;
}
