import {test} from "node:test";
import assert from "node:assert/strict";
import {publicSignal,inspect,extractTrail} from "../supabase/functions/x-radar/review.mjs";
import {plan,collect} from "../supabase/functions/x-radar/search.mjs";
import {project} from "../src/lib/liveMarket.mjs";
import {ranking} from "../src/lib/marketRanking.mjs";
import {cases} from "../src/data/marketReviews2027.mjs";
import {posts} from "../src/data/xPosts2027.mjs";
import {clubs} from "../src/data/market2027.mjs";

const player="Josué Estrada";
const signal={player,club:"usm",handle:"Club_USMP",kind:"arrival",id:"123456789",date:"2026-12-30T14:00:00Z"};
const lease={now:"2026-12-30T15:00:00Z",cursors:{},reserved:60};
test("only full explicit official statements pass",()=>{
  const automatic=(text,handle="Club_USMP",extra={})=>{
    const post={text,...extra};
    return publicSignal(post,inspect(post,handle,[player],["PSierraR"]));
  };
  assert.ok(automatic("¡Bienvenido, Josué Estrada! Refuerzo 2027"));
  assert.ok(automatic("¡Josué Estrada es nuestro nuevo refuerzo para la temporada 2027!"));
  assert.ok(automatic("Josué Estrada no continuará en nuestro equipo."));
  assert.ok(automatic("¡Gracias, Josué Estrada! Te deseamos éxitos en tus próximos proyectos."));
  for (const s of ["Gracias, Josué Estrada","Josué Estrada no seguirá en nuestro equipo esta semana",
    "Josué Estrada es nuevo refuerzo de Otro FC","Josué Estrada es nuestro nuevo refuerzo y capitán",
    "Josué Estrada es nuestro nuevo refuerzo del equipo de reserva","Josué Estrada es nuestro nuevo refuerzo?",
    "Gracias, Josué. Éxitos en tu nueva etapa.","Josué Estrada no es nuestro nuevo refuerzo",
    "Se rumorea que Josué Estrada es nuestro nuevo refuerzo","Josué Estrada es nuestro nuevo refuerzo en 2023"])
    assert.equal(automatic(s),false,s);
  const clear="Josué Estrada es nuestro nuevo refuerzo";
  assert.equal(automatic(clear,"PSierraR"),false);
  assert.equal(automatic(clear,"Club_USMP",{referenced_tweets:[{type:"quoted",id:"999"}]}),false);
});
test("a collected official statement updates a single destination, preserving the departure",async()=>{
  const raw={id:signal.id,author_id:"321",created_at:signal.date,text:player+" es nuestro nuevo refuerzo"};
  const response=await collect({...lease,roster:[player],authors:{"321":signal.handle},reporters:[]},"mock",async url=>{
    const data=url.searchParams.get("query").includes("from:Club_USMP")?[raw]:[];
    return Response.json({data,meta:{result_count:data.length}});
  });
  assert.equal(response.candidates.length,1);
  const [{analysis}]=response.candidates;
  assert.ok(analysis.publish);
  assert.ok(!JSON.stringify(response).includes(raw.text));
  const {teams,feed,results}=project([signal,signal]);
  assert.equal(feed.length,posts.length+1);
  const san=teams.find(c=>c.id==="usm");
  assert.equal(san.altas.filter(m=>m.player===player && m.announced).length,1);
  assert.ok(!san.voceados.some(m=>m.player===player));
  assert.ok(teams.find(c=>c.id==="ali").bajas.some(m=>m.player===player && m.announced));
  assert.equal(results.find(c=>c.player===player).state,"hit");
  assert.equal(cases.find(c=>c.player===player).state,"open");
  assert.ok(clubs.find(c=>c.id==="usm").voceados.some(m=>m.player===player));
});
test("conflicting clubs, duplicates, unknown players and invalid handles cannot publish",()=>{
  const other={...signal,id:"99",club:"uni",handle:"Universitario"};
  for(const list of [[signal,other],[signal,{...signal,id:"8",kind:"departure"}],[{...signal,handle:"ClubALoficial"}],
    [{...signal,player:"Sin Identidad"}],[{...signal,id:posts[0].id}],[{...signal,player:"Jean Pierre Archimbaud"}]]){
    assert.equal(project(list).feed.length,posts.length);
  }
});
test("Transfermarkt is a private lead and X mirrors resolve to one source",()=>{
  const thread="https://www.transfermarkt.pe/rumor/thread/forum/154/thread_id/123";
  const post={text:"Josué Estrada es nuestro nuevo refuerzo",entities:{urls:[{expanded_url:thread}]}};
  const a=inspect(post,"Club_USMP",[player],[]);
  assert.equal(a.kind,"hold");assert.equal(a.thread,thread);
  assert.deepEqual(extractTrail([thread,"https://twitter.com/abc/status/12?x=1 https://x.com/abc/status/12/photo/1",
    "https://www.transfermarkt.pe/a https://user:pwd@example.com/a https://example.com/f?utm_source=y#anchor"]),
    {threads:[thread],sources:["https://x.com/i/status/12","https://example.com/f"]});
});
test("changed queries replay the prior window without a stale page token",()=>{
  const cursor={token:"previous",start:"2026-12-30T11:30:00Z",end:"2026-12-30T12:30:00Z"};
  const jobs=plan({...lease,cursors:{pressB1:cursor,scouts1:cursor}});
  for (const j of jobs.slice(3)) {
    assert.equal(j.start,cursor.start);
    assert.equal(j.url.searchParams.has("next_token"),false);
  }
});
test("filtering cannot manufacture a specialty from a single case",()=>{
 const sample=["ali","ali","ali","uni","sba","sba"].map((destination,i)=>({...cases[0],player:String(i),destination,report:{...cases[0].report,clubs:{[destination]:"altas"}}}));
 assert.equal(ranking(sample,"ali")[0].specialty,null);
 assert.equal(ranking(sample.slice(0,5),"sba")[0].specialty,"ali");
 assert.equal(ranking(sample.slice(0,1))[0].specialty,null);
});

test("the public ranking snapshot agrees with the reviewed destinations",async()=>{
  const {findRoute}=await import("../src/data/seoRoutes.mjs");
  const page=findRoute("/2027/radar/ranking");
  assert.equal(page.heading,"Ranking de dateros");
  assert.equal(page.sections.length,ranking(cases).length);
  for(const section of page.sections){
    assert.doesNotMatch(section.paragraphs.join(" "),/\b1 (aciertos|fallos|pendientes|horas)\b/);
    assert.match(section.paragraphs[2],/Destinos cubiertos/);
    assert.ok(!section.paragraphs[2].includes("undefined"));
  }
});
