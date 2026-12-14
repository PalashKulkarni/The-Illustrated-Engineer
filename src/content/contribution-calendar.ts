// Snapshot of GitHub's public profile calendar, including GitHub's daily intensity levels.
// Source https://github.com/users/PalashKulkarni/contributions (retrieved 2026-12-07).
import type { ContributionCalendar } from "./contributions";

const from = "2025-12-07";
const to = "2026-12-07";
// Nonzero days as [day offset from the start, profile contributions, GitHub intensity].
const active: ReadonlyArray<readonly [number, number, number]> = [
  [89,1,1], [91,2,1], [93,1,1], [159,1,1], [160,6,2], [161,7,2],
  [162,8,2], [163,4,1], [164,9,2], [165,3,1], [166,6,2], [167,1,1],
  [168,3,1], [169,29,4], [170,8,2], [171,5,2], [172,3,1], [173,3,1],
  [174,3,1], [175,2,1], [176,5,2], [177,2,1], [178,5,2], [179,5,2],
  [180,13,3], [181,5,2], [182,1,1], [183,5,2], [184,1,1], [185,2,1],
  [186,4,1], [187,3,1], [188,1,1], [189,1,1], [190,4,1], [191,1,1],
  [193,1,1], [194,2,1], [195,1,1], [196,3,1], [197,2,1], [198,1,1],
  [199,2,1], [200,3,1], [201,1,1], [202,2,1], [218,4,1], [242,2,1],
  [250,6,2], [255,3,1], [258,14,3], [278,2,1], [279,2,1], [280,3,1],
  [284,6,2], [285,19,4], [289,4,1], [297,1,1], [299,6,2], [310,5,2],
  [311,1,1], [313,1,1], [330,3,1], [331,2,1], [332,2,1], [333,1,1],
  [339,7,2], [350,8,2], [354,4,1], [355,5,2], [360,1,1], [365,1,1],
];
const dayMs = 86400000;
const start = Date.parse(from);
const byDay = new Map(active.map(([offset, count, level]) => [offset, { count, level }]));

export const calendarSnapshot: ContributionCalendar = {
  from,
  to,
  total: active.reduce((sum, [,count]) => sum + count, 0),
  activeDays: active.length,
  days: Array.from({ length: 1 + (Date.parse(to) - start) / dayMs }, (_, offset) => ({
    date: new Date(start + offset * dayMs).toISOString().slice(0, 10),
    ...byDay.get(offset) ?? { count: 0, level: 0 },
  })),
};
