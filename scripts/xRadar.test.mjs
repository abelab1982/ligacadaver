import {test} from "node:test";
import assert from "node:assert/strict";
import {accounts, searches, collect, plan} from "../supabase/functions/x-radar/search.mjs";
import {radar} from "../src/data/xPosts2027.mjs";

const lease = {reserved:60, now:"2026-12-28T06:15:00.000Z",cursors:{}};
const item = {id:"2136540818500411647",created_at:"2026-12-28T06:07:00Z",text:"should not be saved"};
const response = (data=[],token) => Response.json({data,meta:{result_count:data.length,next_token:token}});

test("the five queries cover 48 distinct monitored accounts with no user expansions", () => {
  assert.equal(accounts.length,48);
  assert.equal(new Set(accounts.map(h=>h.toLowerCase())).size,48);
  assert.ok(Object.values(radar).flat().every(s=>accounts.includes(s.handle)));
  for (const job of plan(lease)) {
    assert.equal(job.url.origin,"https://api.x.com");
    assert.equal(job.url.pathname,"/2/tweets/search/recent");
    const q=job.url.searchParams.get("query");
    assert.ok(q.length <= 512 && q.includes("-is:retweet") && q.includes("-is:reply"));
    assert.equal(job.url.searchParams.has("expansions"),false);
    assert.equal(job.start,"2026-12-27T18:14:00Z");
    assert.equal(job.end,"2026-12-28T06:14:00Z");
  }
});

test("no request can exceed its reservation even on the last batch", () => {
  for(let reserved=10; reserved<=60; reserved++) {
    const jobs=plan({...lease,reserved});
    assert.ok(jobs.every(j=>j.size>=10 && j.size<=20));
    assert.ok(jobs.reduce((s,j)=>s+j.size,0)<=reserved);
  }
  for (const reserved of [0,9,61,NaN]) assert.throws(()=>plan({...lease,reserved}));
});

test("only IDs and timestamps persist, and pages retain their original time window", async () => {
  let calls=0;
  const r=await collect(lease,"mock",async (url,options)=>{
    assert.equal(options.headers.Authorization,"Bearer mock");
    assert.equal(options.redirect,"error");
    assert.ok(!url.href.includes("mock"));
    return calls++===0 ? response([item],"page2") : response();
  });
  assert.equal(calls,5);
  assert.equal(r.reads,1);
  assert.deepEqual(r.candidates,[{id:item.id,posted_at:item.created_at}]);
  const jobs=plan({...lease,now:"2026-12-28T06:30:00Z",cursors:r.cursors});
  assert.equal(jobs[0].url.searchParams.get("next_token"),"page2");
  assert.equal(jobs[0].end,"2026-12-28T06:14:00Z");
  assert.equal(jobs[1].start,jobs[0].end);
  assert.equal(jobs[1].end,"2026-12-28T06:29:00Z");
  await assert.rejects(collect({...lease,now:"2026-12-28T06:30:00Z",cursors:r.cursors},"mock",async()=>response([item],"page2")),/stalled_page/);
});

test("API errors and missing credentials stop collection without retrying", async () => {
  let calls=0;
  await assert.rejects(collect(lease,"",async()=>calls++),/missing_token/);
  assert.equal(calls,0);
  for(const status of [401,402,429,500]){
    await assert.rejects(collect(lease,"mock",async()=>{ calls++; return new Response(null,{status}); }),new RegExp("x_"+status));
  }
  assert.equal(calls,4);
  await assert.rejects(collect(lease,"mock",async()=>Response.json({meta:{result_count:3}})),/unexpected_response/);
  await assert.rejects(collect(lease,"mock",async()=>response([{id:"bad"}])),/invalid_post/);
  assert.throws(()=>plan({...lease,cursors:{[searches[0].key]:{start:"2026-12-01T00:00:00Z"}}}),/expired_window/);
});

test("five daily Lima searches cover contiguous windows including the overnight gap", async () => {
  let cursors={};
  for (const [now,hours] of [
    ["2026-12-29T08:00:00-05:00",12], // Initial lookback
    ["2026-12-29T11:00:00-05:00",3],
    ["2026-12-29T14:00:00-05:00",3],
    ["2026-12-29T17:00:00-05:00",3],
    ["2026-12-29T21:00:00-05:00",4],
    ["2026-12-30T08:00:00-05:00",11],
  ]) {
    const batch={...lease,now,cursors};
    for(const job of plan(batch)) {
      assert.equal(Date.parse(job.end)-Date.parse(job.start),hours*3600000);
      assert.equal(Date.parse(job.end), Date.parse(now)-60000);
      if (cursors[job.key]) assert.equal(job.start,cursors[job.key].start);
    }
    cursors=(await collect(batch,"mock",async()=>response())).cursors;
  }
});
