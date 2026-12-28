import test from "node:test";
import assert from "node:assert/strict";
import { channel, createMeter, pageFor, shareUrl, summarize } from "../src/lib/audience.mjs";
import { clubs, marketPath } from "../src/data/market2027.mjs";
import { findRoute } from "../src/data/seoRoutes.mjs";

test("a search, a tab change and the home alias never multiply pageviews",()=>{
  const events=[];
  const meter=createMeter((...args)=>events.push(args));
  meter.visit("/","?utm_source=whatsapp","");
  for(const q of ["a","ab","abc","private@example.org"])meter.visit("/2027","?q="+q,"");
  meter.visit("/","?ver=voceados","");
  meter.action("tab","voceados");
  meter.visit("/2027/equipos/universitario","?ver=altas","");
  meter.visit("/2027/equipos/universitario","?anuncios=1","");
  assert.deepEqual(events,[["entry","whatsapp"],["view","market"],["tab","voceados"],["engaged","whatsapp"],["view","club"],["club_view","uni"]]);
});
test("private routes, invalid clubs and the archive redirect send no view",()=>{
  for(const p of ["/admin","/admin/audiencia","/admin/radar","/registro","/login","/oops","/2027/equipos/desconocido"])assert.equal(pageFor(p),null);
  assert.equal(pageFor("/","?tabla=1"),null);
  assert.equal(pageFor("/equipos/universitario").path,"/historico/2026/equipos/universitario");
});
test("all radar links resolve to distinct public pages, including shared legacy links",()=>{
  for(const view of ["fuentes","ranking",""]){
    const legacy=pageFor("/2027","?ver=x&vista="+view);
    assert.deepEqual(legacy,pageFor(legacy.path));
    assert.ok(findRoute(legacy.path).sections.length);
  }
  assert.deepEqual(findRoute("/").sections.map(s=>s.link),clubs.map(marketPath));
});
test("an arrival from a share retains context and counts once",()=>{
  const link=new URL(shareUrl("/2027/equipos/universitario","bajas",true,"whatsapp"));
  assert.equal(link.searchParams.get("ver"),"bajas");
  assert.equal(link.searchParams.get("anuncios"),"1");
  const seen=[];
  const meter=createMeter((...args)=>seen.push(args));
  meter.visit(link.pathname,link.search,"");
  meter.visit("/2027/radar",link.search,"");
  assert.deepEqual(seen.filter(([metric])=>metric.endsWith("entry")),[["entry","whatsapp"],["share_entry","uni"]]);
  assert.equal(channel(new URLSearchParams(),"https://www.google.com.pe/search?q=abc"),"google");
  assert.equal(channel(new URLSearchParams(),"https://google.com.invalid"),"other");
  assert.equal(channel(new URLSearchParams("gclid=ignored"),""),"paid");
});
test("today, seven and 28 day intervals use the Lima date supplied by the server",()=>{
 const rows=[0,6,7,27,28].map(ago=>({ago,metric:"entry",segment:"google",n:2}));
 assert.deepEqual([1,7,28].map(d=>summarize(rows,d).total("entry")),[2,4,8]);
});
