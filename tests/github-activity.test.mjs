import assert from 'node:assert/strict';
import test from "node:test";
import {parseAnnual,retrievePublicTotals,retrieveAnnual,GitHubUnavailable} from '../src/lib/github/activity.ts';
import {calendarSnapshot} from '../src/content/contribution-calendar.ts';
const from='2025-12-08',to='2026-12-07';
const day = i => ({date:new Date(Date.parse(from)+i*86400000).toISOString().slice(0,10), contributionCount:i===364?2:0, contributionLevel:i===364?'SECOND_QUARTILE':'NONE'});
const repo = id => ({repository:{id,isPrivate:false}});
const row = {
  totalCommitContributions:1,totalRepositoriesWithContributedCommits:1,totalRepositoriesWithContributedIssues:1,
  totalRepositoriesWithContributedPullRequests:0,totalRepositoriesWithContributedPullRequestReviews:0,totalRepositoryContributions:1,
  commitContributionsByRepository:[repo('A')],issueContributionsByRepository:[repo('A')],
  pullRequestContributionsByRepository:[],pullRequestReviewContributionsByRepository:[],
  repositoryContributions:{pageInfo:{hasNextPage:false},nodes:[repo('B')]},
  contributionCalendar:{totalContributions:2,weeks:[{contributionDays:Array.from({length:365},(_,i)=>day(i))}]},
};
const fixture = () => ({data:{user:{contributionsCollection:structuredClone(row)}}});
const output = parseAnnual(fixture(),from,to);
assert.deepEqual([output.total,output.activeDays,output.days.at(-1).date,output.repositories],[2,1,to,2]);
const altered=fixture();
altered.data.user.contributionsCollection.totalRepositoriesWithContributedIssues=2;
assert.equal(parseAnnual(altered,from,to).repositories,null);
const missing=fixture();
missing.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays.splice(45,1);
assert.throws(()=>parseAnnual(missing,from,to),GitHubUnavailable);
assert.deepEqual([calendarSnapshot.days.length,calendarSnapshot.total,calendarSnapshot.activeDays],[366,294,72]);
const json=(data,headers)=>new Response(JSON.stringify(data),{headers});
const responseRepo = (id, stars, fork=false)=>({id,owner:{login:'PalashKulkarni'},private:false,fork,stargazers_count:stars});
test("GitHub metrics retain scope, validation, pagination and backoff", async () => {
  let pages=0;const requests=[];
  global.fetch=async url=>{
    requests.push(url);
    if(url.includes('search')) return json({incomplete_results:false,total_count:url.includes('is%3Apr')?7:8});
    pages++;
    return url.endsWith('page=1')?json([responseRepo(10,1),responseRepo(11,99,true)],{link:'<https://api.github.com/example>; rel="next"'}):json([responseRepo(12,3)]);
  };
  const totals=await retrievePublicTotals();
  assert.deepEqual([totals.stars,totals.pulls,totals.issues,pages],[4,7,8,2]);
  global.fetch=async()=>new Response('{}',{status:429,headers:{'retry-after':'400'}});
  await assert.rejects(retrievePublicTotals, err=>err instanceof GitHubUnavailable && err.retryAt>=Date.now()+399000);
  global.fetch=async()=>json({}, {'x-oauth-scopes':'repo'});
  await assert.rejects(()=>retrieveAnnual('fixture-only'),GitHubUnavailable);
  let verified=false;
  global.fetch=async (url, init)=>{
    if(url.endsWith('/user')) return json({}, {'x-oauth-scopes':''});
    const {variables}=JSON.parse(init.body);
    const dates=Array.from({length:365},(_,i)=>({...day(i),date:new Date(Date.parse(variables.from)+i*86400000).toISOString().slice(0,10)}));
    const data=fixture();
    data.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays=dates;
    verified=variables.login==='PalashKulkarni' && !String(url).includes('fixture-only');
    return json(data);
  };
  const annual=await retrieveAnnual('fixture-only');
  assert.equal(annual.days.length,365);
  assert.ok(verified);
});
