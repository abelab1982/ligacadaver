import assert from "node:assert/strict";
import {test} from "node:test";
import {plan,accounts,collect} from "../supabase/functions/x-radar/search.mjs";
import {inspect,linkedOrigin} from "../supabase/functions/x-radar/review.mjs";
import {reporters} from "../src/data/marketReviews2027.mjs";
import {allSources,developments,sourceCount,posts} from "../src/data/xPosts2027.mjs";
import {ranking,evaluateMoves} from "../src/lib/marketRanking.mjs";
import {preview} from "../src/lib/marketPreview.mjs";
import {clubs} from "../src/data/market2027.mjs";

const now="2026-12-29T13:00:00Z", lease={now,cursors:{},reserved:60};
const first="CristhianFanrr2", second="PSierraR";
test("five batches separate club farewells and press reports",()=>{
 const jobs=plan(lease);
 assert.deepEqual(jobs.map(j=>j.key),["teamsA1","teamsB1","pressA1","pressB2","scouts2"]);
 assert.equal(jobs.reduce((n,j)=>n+j.size,0),56);
 assert.equal(sourceCount+clubs.length,accounts.length);
 assert.ok(allSources.every(s=>accounts.includes(s.handle)));
 for(const h of [first,second,"luissfabiani","gianfzelaya","urieliugt","lucas_rossafa"]){
   assert.ok(reporters.has(h));
   assert.ok(jobs[4].url.searchParams.get("query").includes("from:"+h));
 }
 assert.equal(plan({...lease,reserved:50}).length,5);
 assert.equal(new Set(accounts).size,48);
});
test("quoted IDs and X links resolve locally, while relays never score",()=>{
 const post={id:"123",text:"André Carrillo jugará en Alianza Lima https://t.co/x",
   referenced_tweets:[{type:"quoted",id:"111"}],entities:{urls:[
    {expanded_url:"https://x.com/abc/status/111?s=2"},
    {expanded_url:"https://twitter.com/def/status/222/photo/1"},
    {expanded_url:"https://x.com.evil.test/f/status/333"},
    {expanded_url:"https://x.com/abc/status/123"}]}};
 assert.deepEqual(linkedOrigin(post),["111","222"]);
 const check=p=>inspect(p,first,["André Carrillo"],[...reporters]);
 assert.equal(check(post).reason,"republicacion");
 assert.equal(check({text:"André Carrillo jugará en Alianza Lima según fuentes"}).kind,"hold");
 assert.equal(check({text:"André Carrillo jugará en Alianza Lima"}).kind,"forecast");
 assert.equal(check({text:"André Carrillo no fichará por Alianza Lima"}).reason,"cambio_negociacion");
 assert.equal(check({text:"Se cayó el acuerdo de André Carrillo con Alianza Lima"}).reason,"cambio_negociacion");
});
test("scoring follows a verified original once and rejects loops or misattribution",()=>{
 const entry=(id,handle,hour,fields={})=>({id,handle,player:"Demo",clubs:{ali:"voceados"},date:new Date(Date.UTC(2026,11,1,hour)).toISOString(),...fields});
 const a=entry("1",first,1),b=entry("2",second,2,{originId:"1"}),c=entry("3",second,3,{relay:true});
 const result=entry("4","ClubALoficial",5,{official:true,clubs:{ali:"altas"}});
 const review={reports:["1","2","3"],player:"Demo",destination:"ali",announcement:"4"};
 const calculate=orig=>evaluateMoves([orig,b,c,result],[review],reporters);
 const rows=ranking(calculate(a));
 assert.equal(rows.length,1);assert.equal(rows[0].handle,first);assert.equal(rows[0].hits,1);
 assert.equal(rows[0].medianHours,4);assert.equal(rows[0].remaining,9);
 assert.throws(()=>calculate({...a,originId:"2"}));
 assert.throws(()=>calculate({...a,player:"Otro"}));
 assert.throws(()=>calculate({...a,date:b.date,originId:"2"}));
});
test("a repeat from the same author retains history but does not create a second source",()=>{
 const sample=["1","2","3"].map((id,i)=>({id,posted_at:new Date(Date.UTC(2026,11,28,i)).toISOString(),
   analysis:{kind:i?"forecast":"negotiation",handle:first,club:"ali",player:"André Carrillo"}}));
 const r=preview([...sample,{...sample[1]}]);
 assert.equal(r.changes.length,1);assert.equal(r.changes[0].sources,1);
 assert.equal(r.changes[0].timeline.length,3);assert.deepEqual(r.repeated,["2"]);
 assert.equal(r.cases.filter(c=>c.player==="André Carrillo").length,1);
 assert.equal(r.changes[0].status,"Destino reportado");
});
test("a duplicate post consumes one analysis only, while preserving X receipt totals",async()=>{
 let calls=0;
 const r=await collect({...lease,authors:{9:first},roster:[],reporters:[...reporters],aiSlots:6},"mock",async u=>{
  if(typeof u==="string"){calls++;return new Response(null,{status:503})}
  return Response.json({data:[{id:"21",author_id:"9",created_at:now,text:"Jugador Nuevo jugará en Alianza Lima"}],meta:{result_count:1}});
 },"mock");
 assert.equal(calls,1);assert.equal(r.reads,5);assert.equal(r.reads,r.candidates.length);
 assert.ok(!JSON.stringify(r).includes("jugará en"));
});
test("timeline sources have dates in order and supported clubs, with no extra points",()=>{
 for(const d of developments){
  assert.ok(d.clubs.every(id=>clubs.some(c=>c.id===id)));
  for(const [i,e] of d.events.entries()){
   assert.equal(new URL(e.url).protocol,"https:");
   assert.ok(Number.isFinite(Date.parse(e.date))&&(!i||d.events[i-1].date<e.date));
  }
 }
 assert.ok(posts.every(p=>!p.article.includes("undefined")));
});

test("replay an unfinished window on a changed query without reusing a pagination token",()=>{
 const start="2026-12-29T01:01:02Z";
 const job=previous=>plan({...lease,cursors:{clubs1:previous}}).find(j=>j.key==="teamsB1");
 assert.equal(job({start}).start,start);
 assert.equal(job({start,token:"old"}).url.searchParams.has("next_token"),false);
 assert.match(job({start}).url.searchParams.get("query"),/from:cu_cutervo/);
 assert.ok(!accounts.includes("ClubCUoficial"));
});

test("all clubs get farewell terms without flooding the journalist queries or losing cursors",()=>{
 const cursors={peru1:{start:"2026-12-29T00:59:04Z"},peru2:{start:"2026-12-29T00:59:04Z"},
   clubs1:{start:"2026-12-29T00:59:04Z"},regional1:{start:"2026-12-29T00:59:04Z"}};
 const jobs=plan({...lease,cursors});
 const qs=jobs.map(j=>j.url.searchParams.get("query"));
 for(const j of jobs.slice(0,4))assert.equal(j.start,cursors.peru1.start);
 for (const q of qs.slice(0,2)) {
   for(const term of ["gracias","éxitos","no continuará","no seguirá","despedimos"]) assert.ok(q.includes(term));
 }
 assert.ok(qs[0].includes("from:ClubALoficial"));
 assert.ok(qs.slice(2).every(q=>!q.includes("gracias")));
 const handles=qs.flatMap(q=>[...q.matchAll(/from:(\w+)/g)].map(m=>m[1]));
 assert.deepEqual(handles.sort(),[...accounts].sort());
});
