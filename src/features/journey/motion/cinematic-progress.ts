// Rates use normalized progress per second. The two profiles keep short
// ink reveals responsive and give larger scene transformations room to settle.
export const pacing = {
  ink: { near: .065, far: .115, velocity: 3.8, settle: 540 },
  scene: { near: .075, far: .155, velocity: 2.7, settle: 760 },
} as const;

export type Pacing = keyof typeof pacing;

export function approachProgress(
  current:number, target:number, elapsed:number, idle:number, profile:Pacing,
) {
  const {near,far,velocity,settle} = pacing[profile];
  const difference=target-current;
  const gap=Math.abs(difference);
  if (gap<.002 || idle>=settle) return target;
  const resistance=gap<.1 ? near : far;
  const step=Math.min(gap*(1-Math.exp(-elapsed/resistance)),velocity*elapsed);
  return current+Math.sign(difference)*step;
}
