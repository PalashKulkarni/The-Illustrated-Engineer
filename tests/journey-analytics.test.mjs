import assert from "node:assert/strict";
import test from "node:test";
import { analyticsConfig } from "../src/lib/analytics/config.ts";
import { analyticsEligible, googleTag } from "../src/lib/analytics/google-tag.ts";
import { journeyMilestones } from "../src/lib/analytics/milestones.ts";

const measurement = { NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-EXAMPLE01" };
const live = { ...measurement, VERCEL_ENV: "production" };
const local = { JOURNEY_ANALYTICS_TEST_MODE: "1" };
const opening = { chapter: "person", atChapterEnd: false, endingVisible: false };

test("production, branch previews and loopback testing are isolated", () => {
  assert.equal(analyticsConfig("/", { NODE_ENV:"production", ...measurement }).mode, "off");
  assert.equal(analyticsConfig("/", { ...live, VERCEL_ENV:"preview", ...local }).mode, "off");
  assert.equal(analyticsConfig("/", { ...local, VERCEL:"1" }).mode, "off");
  assert.equal(analyticsConfig("/illustrated-preview", live).mode, "off");
  assert.equal(analyticsConfig("/", { VERCEL_ENV:"production" }).mode, "off");
  assert.equal(analyticsConfig("/", { ...live, NEXT_PUBLIC_GA_MEASUREMENT_ID:"https://bad.test" }).mode, "off");
  const production = analyticsConfig("/", live);
  assert.equal(analyticsEligible(production, new URL("https://palash-being-built.vercel.app/")), true);
  assert.equal(analyticsEligible(production, new URL("http://palash-being-built.vercel.app/")), false);
  assert.equal(analyticsEligible(production, new URL("https://palash-being-built.vercel.app/illustrated-preview")), false);
  assert.equal(analyticsEligible(production, new URL("https://deployment-preview.vercel.app/")), false);
  const mock = analyticsConfig("/", local);
  assert.equal(analyticsEligible(mock, new URL("http://127.0.0.1:3000/")), true);
  assert.equal(analyticsEligible(mock, new URL("http://127.0.0.1:3000/illustrated-preview")), false);
  assert.equal(analyticsEligible(mock, new URL("https://example.org/")), false);
});

test("raw visibility cancels skipped visits and a restart clears per-attempt milestones", context => {
  context.mock.timers.enable({ apis:["setTimeout"] });
  const events=[];
  const tracker=journeyMilestones(event=>events.push(event));
  tracker.observe(opening);
  context.mock.timers.tick(1000);
  assert.equal(events.length,0);
  tracker.setActive(true);
  tracker.observe({...opening,chapter:"foundations",atChapterEnd:true});
  context.mock.timers.tick(300);
  tracker.observe({...opening,chapter:"work",project:"rescuel"});
  context.mock.timers.tick(350);
  tracker.observe(opening);
  context.mock.timers.tick(700);
  tracker.observe({...opening,atChapterEnd:true});
  context.mock.timers.tick(500);
  tracker.observe({...opening,chapter:"work",project:"restaurant"});
  context.mock.timers.tick(800);
  tracker.detailsOpened("restaurant");
  tracker.detailsOpened("restaurant");
  tracker.performanceCompleted("restaurant");
  tracker.performanceCompleted("restaurant");
  tracker.observe({...opening,chapter:"ending",atChapterEnd:true,endingVisible:true});
  context.mock.timers.tick(700);
  context.mock.timers.tick(151);
  context.mock.timers.tick(500);
  tracker.observe(opening);
  context.mock.timers.tick(1000);
  assert.deepEqual(events.map(event=>event.name),[
    "journey_started","chapter_viewed","chapter_completed","project_viewed","chapter_viewed",
    "technical_details_opened","character_video_completed","chapter_viewed","journey_completed","chapter_completed",
  ]);
  assert.deepEqual(events[3].params, {project_id:"restaurant",project_name:"AI-Assisted Restaurant Co-Pilot"});
  assert.equal(events.some(event=>event.params?.chapter_id==="foundations"),false);
  tracker.restart();
  tracker.observe(opening);
  context.mock.timers.tick(700);
  assert.deepEqual(events.slice(-3).map(event=>event.name),["journey_restarted","journey_started","chapter_viewed"]);
  tracker.setActive(false);
  tracker.observe({...opening,endingVisible:true});
  context.mock.timers.tick(2000);
  assert.equal(events.at(-1).name,"chapter_viewed");
});

test("mock consent queues one sanitized page view, blocks events after withdrawal and never loads a script", () => {
  global.window={location:new URL("http://localhost:3000/?email=someone@example.org#ending")};
  global.document={ referrer:"https://example.net/path?email=someone@example.org#hash" };
  try {
    const tracker=googleTag(analyticsConfig("/", local));
    tracker.send({name:"journey_started"});
    assert.equal(window.dataLayer,undefined);
    const contact={name:"contact_clicked",params:{contact_type:"email"}};
    tracker.grant();
    tracker.grant();
    tracker.send(contact);
    tracker.deny();
    tracker.send({name:"journey_completed"});
    assert.equal(window["ga-disable-G-LOCALTEST0"],true);
    tracker.grant();
    tracker.send({name:"journey_restarted"});
    const commands=window.dataLayer.map(command=>Array.from(command));
    const pageViews=commands.filter(command=>command[1]==="page_view");
    assert.equal(pageViews.length,1);
    assert.deepEqual(pageViews[0][2],{
      page_location:"https://palash-being-built.vercel.app/",
      page_referrer:"https://example.net/",
      page_title:"The Illustrated Engineer",
    });
    assert.deepEqual(commands.find(command=>command[1]==="contact_clicked")[2],contact.params);
    assert.ok(!JSON.stringify(commands).includes("someone@example.org"));
    assert.ok(!commands.some(command=>command[1]==="journey_completed"));
    assert.equal(commands.filter(command=>command[0]==="config").length,1);
  } finally {
    delete global.window;
    delete global.document;
  }
});

test("blocked or abandoned Google scripts never flush queued events", () => {
  const scripts=[];
  global.window={location:new URL("https://palash-being-built.vercel.app/")};
  global.document={
    referrer:"",
    createElement(){return {remove(){this.removed=true;}};},
    head:{append(script){scripts.push(script);}},
  };
  try {
    const tracker=googleTag(analyticsConfig("/",live));
    assert.equal(scripts.length,0);
    tracker.grant();
    assert.equal(scripts.length,1);
    tracker.send({name:"journey_started"});
    scripts[0].onerror();
    assert.equal(scripts[0].removed,true);
    assert.equal(window.dataLayer.length,1);
    tracker.deny();
    tracker.grant();
    tracker.send({name:"audio_enabled"});
    const staleLoad=scripts[1].onload;
    tracker.deny();
    tracker.grant();
    staleLoad();
    assert.equal(window.dataLayer.some(command=>command[0]==="event"),false);
    scripts[2].onload();
    assert.deepEqual(window.dataLayer.filter(command=>command[0]==="event").map(command=>command[1]),["page_view"]);
  } finally {
    delete global.window;
    delete global.document;
  }
});
