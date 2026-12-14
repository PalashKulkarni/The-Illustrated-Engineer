import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import { publicClipFiles, performances, exhibitPerformances } from "../src/features/journey/character/performances.ts";
import { chapters } from "../src/content/chapters.ts";
import { exhibitOrder } from "../src/content/work.ts";
import { canIndex, publicSite } from "../src/config/site.ts";
import { solver } from "../src/content/problem-solver.ts";

test("every approved character clip and its two stills exist in the public runtime catalog", () => {
  assert.equal(publicClipFiles.size,30);
  assert.deepEqual([...new Set(chapters.map(chapter=>chapter.id))].sort(),Object.keys(performances).sort());
  assert.deepEqual([...exhibitOrder].sort(),Object.keys(exhibitPerformances).sort());
  assert.deepEqual(fs.readdirSync("public/illustrated/motion").sort(),[...publicClipFiles].sort());
  for (const file of publicClipFiles) assert.ok(fs.statSync(path.join("public","illustrated","motion",file)).size>0);
  assert.ok(fs.statSync(path.join("public",publicSite.image)).size>0);
  for (const {mark} of [...solver.ratings,...solver.platforms]) {
    assert.ok(fs.statSync(path.join("public","illustrated","platforms",mark+".svg")).size>0);
  }
  assert.ok(fs.statSync("public/illustrated/mark.svg").size>0);
  assert.ok(fs.statSync("public/illustrated/notices/quantumtrade.txt").size>0);
});

test("the journey and GitHub API have one route each and indexing requires explicit production opt-in", () => {
  assert.ok(fs.existsSync("src/app/page.tsx"));
  assert.ok(fs.existsSync("src/app/api/github/activity/route.ts"));
  assert.deepEqual(fs.readdirSync("public"),["illustrated"]);
  for (const retired of ["illustrated-preview","journey-preview","lab"]) assert.equal(fs.existsSync("src/app/"+retired),false);
  assert.equal(canIndex({VERCEL_ENV:"production"}),false);
  assert.equal(canIndex({VERCEL_ENV:"preview",PORTFOLIO_INDEXING:"1"}),false);
  assert.equal(canIndex({VERCEL_ENV:"production",PORTFOLIO_INDEXING:"1"}),true);
});
