import { test } from "node:test";
import assert from "node:assert/strict";
import { ranking, evaluateMoves, minimumResolved } from "../src/lib/marketRanking.mjs";
import { cases, contextOnly } from "../src/data/marketReviews2027.mjs";
import { posts } from "../src/data/xPosts2027.mjs";

test("all editorial reports have an explicit decision, with no percentage for tiny samples", () => {
  assert.deepEqual(posts.filter(p => !p.official).map(p => p.id).sort(),
    [...cases.map(c => c.report.id), ...Object.keys(contextOnly)].sort());
  assert.equal(cases.filter(c => c.state === "hit").length, 4);
  assert.equal(cases.filter(c => c.state === "open").length, 2);
  assert.ok(ranking(cases).every(r => r.rank === null && r.rate === null));
  assert.ok(cases.every(c => !c.first));
  const vidales = cases.find(c => c.player === "Jhonny Vidales");
  assert.equal(vidales.leadHours, 536);
  assert.equal(vidales.outcome.handle,"Universitario");
  assert.deepEqual(ranking(cases,"cie"), []);
  const macedo = list => list.find(r => r.handle === "MacedoJeronimo");
  assert.equal(macedo(ranking(cases)).pending, 1);
  assert.equal(macedo(ranking(cases,"mel")).hits, 1);
  assert.equal(macedo(ranking(cases,"sba")).hits, 0);
});

const entry = (id,hour,handle = "a",official = false) => ({
  id, handle, official, author: handle, player:"Demo", clubs:{x:"altas",y:"bajas"},
  date: new Date(Date.UTC(2026,11,1,hour)).toISOString(),
});
const reporters = new Set(["a","b"]);
const demo = {player:"Demo", destination:"x", reports:["a1","a2","b1"], announcement:"ok"};
const fixtures = [entry("a1",8),entry("a2",1),entry("b1",2,"b"),entry("ok",10,"club",true)];

test("earliest report per journalist, competing forecasts and announcements", () => {
  const evaluated = evaluateMoves(fixtures,[demo],reporters);
  assert.deepEqual(evaluated.map(c => [c.report.id,c.first,c.leadHours]), [["b1",false,8],["a2",true,9]]);
  const tied = evaluateMoves(fixtures.map(f => f.id === "b1" ? entry("b1",1,"b") : f),[demo],reporters);
  assert.ok(tied.every(c => !c.first));
  const late = evaluateMoves([...fixtures,entry("late",10),entry("later",13)],
    [{...demo,reports:["late","later"]}],reporters);
  assert.deepEqual(late,[]);
  assert.throws(() => evaluateMoves(fixtures,[{...demo,destination:"y"}],reporters));
  assert.throws(() => evaluateMoves(fixtures,[{...demo,reports:["ok"]}],reporters));
  assert.throws(() => evaluateMoves(fixtures,[demo,demo],reporters));
});

test("unconfirmed is never an automatic miss, and dated rejections require evidence", () => {
  const open = {...demo,announcement:undefined};
  assert.ok(evaluateMoves(fixtures,[open],reporters).every(c => c.state === "open"));
  assert.throws(() => evaluateMoves(fixtures,[{...open,rejection:{reason:"No announcement"}}],reporters));
  const rejection = {date:entry("d",48).date,url:"https://example.org/source",reason:"Descarte oficial"};
  const closed = evaluateMoves(fixtures,[{...open,rejection}],reporters);
  assert.ok(closed.every(c => c.state === "miss" && c.leadHours === null));
});

test("threshold uses resolved predictions per filter, equal rates share rank, and pending cases do not dilute accuracy", () => {
  const sample = (handle, hits) => Array.from({length:minimumResolved+1}, (_,i) => ({
    report:{handle,author:handle,clubs:i ? {x:"altas"} : {y:"altas"}},
    state:i === minimumResolved ? "open" : i < hits ? "hit" : "miss",
    leadHours:i+1, first:false,
  }));
  const group = [...sample("b",8),...sample("a",8),...sample("d",5)];
  const rows = ranking(group);
  assert.deepEqual(rows.map(r => [r.handle,r.rank,r.rate]),[["a",1,.8],["b",1,.8],["d",3,.5]]);
  assert.equal(rows[0].medianHours,4);
  assert.ok(ranking(group,"x").every(r => r.rate === null && r.rank === null));
});
