"use client";

import { useEffect, useRef } from "react";
import { useSound } from "../preferences";
import { clipRoot, clips, type ClipName } from "./clips";
import styles from "../illustrated.module.css";

export function ClipPlayer({name, playing, rate = 1, endAt, frameAccurate = false, bufferOpening = false,
  time, onFinish, onFailure, onTime}: {
  name: ClipName;
  playing: boolean;
  rate?: number;
  endAt?: number;
  frameAccurate?: boolean;
  bufferOpening?: boolean;
  time: { current: number };
  onFinish?: () => void;
  onFailure?: () => void;
  onTime?: (seconds:number) => void;
}) {
  const sound=useSound();
  const ref = useRef<HTMLVideoElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const handlers = useRef({onFinish,onFailure,onTime});
  const intent=useRef(playing);
  const syncPlayback=useRef<()=>void>(undefined);
  useEffect(()=>{
    const video=ref.current;
    if (!video) return;
    video.muted=!sound;
    syncPlayback.current?.();
  },[sound]);
  useEffect(() => { handlers.current = {onFinish,onFailure,onTime}; },[onFinish,onFailure,onTime]);
  useEffect(()=>{
    intent.current=playing;
    syncPlayback.current?.();
  },[playing]);

  useEffect(() => {
    const video = ref.current!;
    const clip = clips[name];
    const buffer = surface.current?.getContext("2d");
    // Replace the entire RGBA frame in one operation, retaining the previous
    // image through stalls and compositor layer changes during the welcome.
    if (buffer) buffer.globalCompositeOperation="copy";
    let ready = false;
    let disposed = false;
    let finished = false;
    let revealed = false;
    let pendingPlay = false;
    let resumeAt = 0;
    let frame = 0;
    let videoFrame = 0;

    function draw(_now?: number, metadata?: VideoFrameCallbackMetadata) {
      if (disposed || finished) return;
      const presented=metadata?.mediaTime ?? video.currentTime;
      if (endAt !== undefined && presented >= endAt) {
        ended();
        return;
      }
      if (!video.seeking && video.readyState >= 2 && presented >= resumeAt - .08) {
        if (buffer) {
          try {
            buffer.drawImage(video,0,0);
          } catch {
            fail();
            return;
          }
          if (!revealed) video.dataset.buffered="";
        }
        if (!revealed) {
          revealed=true;
          video.dataset.ready="";
        }
        handlers.current.onTime?.(frameAccurate?presented:video.currentTime);
      }
      if (disposed || video.paused || document.hidden) return;
      if (video.requestVideoFrameCallback) videoFrame = video.requestVideoFrameCallback(draw);
      else frame = requestAnimationFrame(draw);
    }

    function cancelFrame() {
      cancelAnimationFrame(frame);
      video.cancelVideoFrameCallback?.(videoFrame);
    }

    function fail() {
      if (disposed || finished) return;
      finished=true;
      cancelFrame();
      video.removeAttribute("data-ready");
      handlers.current.onFailure?.();
    }

    function sync() {
      if (!ready || disposed || finished) return;
      if (!intent.current || document.hidden) {
        if(!video.paused)video.pause();
        return;
      }
      if (pendingPlay || !video.paused || video.seeking || video.readyState < 2) return;
      pendingPlay=true;
      let interrupted=false;
      void video.play().catch(error => {
        if (disposed || finished) return;
        if (error.name==="NotAllowedError" && !video.muted) {
          // Some browsers require a fresh gesture for each audible video.
          video.muted=true;
          interrupted=true;
        } else {
          interrupted=error.name==="AbortError";
          if (!interrupted) fail();
        }
      }).finally(()=>{
        pendingPlay=false;
        if(!disposed && (interrupted || !intent.current || document.hidden))sync();
      });
    }

    function load() {
      if(ready || disposed) return;
      // Some WebM decoders support VP9 but discard its alpha channel.
      const sample = document.createElement("canvas");
      sample.width = sample.height = 1;
      const context = sample.getContext("2d",{willReadFrequently:true});
      if (!context) { fail(); return; }
      try {
        context.drawImage(video,0,0,2,2,0,0,1,1);
        if (context.getImageData(0,0,1,1).data[3] > 32) { fail(); return; }
      } catch { fail(); return; }
      ready = true;
      resumeAt = Math.min(time.current,(endAt ?? clip.duration)-.08);
      if (resumeAt > .08) video.currentTime = resumeAt;
      sync();
    }
    function running() {
      if (disposed || finished) return;
      cancelFrame();
      if (video.requestVideoFrameCallback) videoFrame = video.requestVideoFrameCallback(draw);
      else frame = requestAnimationFrame(draw);
    }
    function ended() {
      if (finished || disposed) return;
      finished = true;
      cancelFrame();
      if (!video.ended) video.pause();
      time.current = 0;
      handlers.current.onFinish?.();
    }
    video.playbackRate = rate;
    syncPlayback.current=sync;
    video.addEventListener("loadeddata",load);
    video.addEventListener("seeked",sync);
    video.addEventListener("playing",running);
    video.addEventListener("pause",cancelFrame);
    video.addEventListener("ended",ended);
    video.addEventListener("error",fail);
    document.addEventListener("visibilitychange",sync);
    if (video.readyState >= 2) load();

    return () => {
      disposed = true;
      syncPlayback.current=undefined;
      cancelFrame();
      if (!finished && !video.ended) time.current = video.currentTime;
      video.removeEventListener("loadeddata",load);
      video.removeEventListener("seeked",sync);
      video.removeEventListener("playing",running);
      video.removeEventListener("pause",cancelFrame);
      video.removeEventListener("ended",ended);
      video.removeEventListener("error",fail);
      document.removeEventListener("visibilitychange",sync);
      video.pause();
    };
  },[name,rate,endAt,time,frameAccurate]);

  useEffect(() => {
    const video = ref.current!;
    video.src = clipRoot+clips[name].src;
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  },[name]);

  return <>
    <video ref={ref} className={styles.clip} muted playsInline preload="auto" aria-hidden="true" />
    {bufferOpening && <canvas className={styles.buffer} ref={surface} width={384} height={864} aria-hidden="true" />}
  </>;
}
