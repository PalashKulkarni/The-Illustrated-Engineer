export const track = [
  {speed:0, force:.15, turn:.04}, {speed:22, force:.24, turn:.08},
  {speed:43, force:.32, turn:.17}, {speed:49, force:.28, turn:.21},
  {speed:51, force:.45, turn:.26}, {speed:45, force:3.2, turn:2.1},
  {speed:0, force:.31, turn:.19},
] as const;
export const impactThreshold=2.5;
export const impactFrame=track.findIndex(row=>row.force>=impactThreshold);

export const impact=track[impactFrame];
export const peakSpeed=Math.max(...track.map(row=>row.speed));
export const forceLabel=(force:number)=>force.toFixed(2)+" g";
export const countdownSeconds=8;
