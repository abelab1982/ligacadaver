import { test } from "node:test";
import assert from "node:assert/strict";
import { season, ready } from "../src/data/season2027.mjs";
import { clubs, allMoves, categories, describe, statusOf, filterClubs, marketPath } from "../src/data/market2027.mjs";
import { teamsById, findRoute, allRoutes } from "../src/data/seoRoutes.mjs";
import { fixtures2026, seasonTable, sanctions } from "../src/data/archive2026.mjs";
import { validateSeason, standings } from "../src/lib/standings.mjs";

test("the home page shows 2027 and the completed season has its own archive", () => {
  const home = findRoute("/");
  assert.match(home.heading, /Mercado de pases.*2027/);
  assert.equal(home.title, findRoute("/2027").title);
  assert.equal(home.sections.length, clubs.length);
  assert.match(findRoute("/historico/2026").heading, /2026/);
  assert.ok(findRoute("/historico/2026/apertura/fecha-1"));
});

const rules = { win: 3, draw: 1, loss: 0, order: ["points","goalDifference","goalsFor"] };
const sample = {
  published: true, basesUrl: "https://example.org/bases", fixtureUrl: "https://example.org/fixture",
  names: { a:"A", b:"B", c:"C" }, rules,
  stages: [{ id:"g", label:"Grupo", teams:["a","b","c"] }],
  tables: [{ id:"g", label:"Grupo", stages:["g"], adjustments:[] }],
  fixtures: [{ id:"one", stage:"g", round:3, homeId:"a", awayId:"b" }],
};

test("market entries have unique clubs, shareable paths, dates and sources", () => {
  assert.equal(new Set(allRoutes.map(r => r.path)).size, allRoutes.length);
  assert.equal(new Set(clubs.map(c => c.id)).size, clubs.length);
  assert.equal(new Set(allMoves.map(m => m.player)).size, allMoves.length);
  for (const c of clubs) {
    assert.ok(findRoute(marketPath(c)).heading.includes(c.name));
    for (const m of c.moves) {
      assert.equal(new URL(m.source.url).protocol, "https:");
      assert.ok(m.source.label && m.player && m.kind);
    }
  }
  assert.equal(filterClubs("  LuPu ", true)[0].moves[0].player, "Hernán Lupú");
  assert.equal(filterClubs("Cristal", false)[0].id, "cri");
  assert.equal(filterClubs("xxxx", false).length, 0);
  assert.ok(filterClubs("", true).flatMap(c => c.moves).every(m => m.announced));
});

test("the market directory never populates an unpublished fixture", () => {
  assert.equal(ready, season.published);
  if (!ready) assert.deepEqual(season.fixtures, []);
  assert.throws(() => validateSeason({...sample,published:false}));
  assert.throws(() => validateSeason({...sample,basesUrl:null}));
  assert.throws(() => validateSeason({...sample,fixtures:[]}));
});

test("invalid official games cannot silently affect the table", () => {
  const f = sample.fixtures[0];
  for (const patch of [{awayId:"a"},{homeId:"unknown"},{homeScore:0},{round:0},{stage:"?"},{homeScore:-1,awayScore:2}]) {
    assert.throws(() => validateSeason({...sample,fixtures:[{...f,...patch}]}));
  }
  assert.throws(() => validateSeason({...sample,fixtures:[f,{...f,id:"other"}]}));
  assert.throws(() => validateSeason({...sample,fixtures:[f,{...f,round:4}]}));
});

test("odd group, rest, exact score, unresolved ties and reversible projections", () => {
  assert.ok(validateSeason(sample));
  const calc = score => standings(sample,sample.tables[0],new Map([["one",score]]));
  assert.deepEqual(calc([null,1]).map(t => t.played),[0,0,0]);
  assert.deepEqual(calc([0,0]).map(t => t.rank),[1,1,3]);
  assert.deepEqual(calc([2,4]).map(t => [t.id,t.points,t.goalDifference]),[["b",3,2],["c",0,0],["a",0,-2]]);
  assert.deepEqual(calc([1,0]).map(t => t.points),[3,0,0]);
  assert.deepEqual(standings(sample,sample.tables[0]).map(t => t.rank),[1,1,1]);
});

test("replays all 306 real fixtures including sanctions, ignoring picks on completed games", () => {
  const phases = ["apertura","clausura"];
  const replay = { ...sample, names: Object.fromEntries(Object.entries(teamsById).map(([id,t]) => [id,t.name])),
    stages: phases.map(id => ({id, label:id, teams:Object.keys(teamsById)})),
    fixtures: fixtures2026.map(f => ({...f,stage:f.phase})),
    tables: [...phases,"acumulada"].map(id => ({
      id, label:id, stages:id === "acumulada" ? phases : [id],
      adjustments:sanctions.filter(a => id === "acumulada" || a.phase === id)
        .map(a => ({team:a.id,delta:-a.points,reason:a.resolutions})),
    })),
  };
  assert.ok(validateSeason(replay));
  const fake = new Map(replay.fixtures.map(f => [f.id,[20,0]]));
  const stats = r => [r.id,r.played,r.won,r.points,r.goalDifference,r.goalsFor];
  for (const t of replay.tables) {
    assert.deepEqual(standings(replay,t,fake).map(stats),seasonTable(t.id).teams.map(stats));
  }
});

test("all market tabs have traceable entries and rumors never count as announcements", () => {
  for (const c of clubs) {
    const route = findRoute(marketPath(c));
    const names = new Set();
    assert.ok(c.bajas.length > 0);
    for (const key of Object.keys(categories)) {
      for (const item of c[key]) {
        assert.ok(!names.has(item.player), c.name + " duplicate " + item.player);
        names.add(item.player);
        assert.equal(new URL(item.source.url).protocol, "https:");
        assert.ok(item.source.label && item.player && statusOf(key,item));
        assert.ok(route.sections[0].paragraphs.some(p => p.includes(item.player) && p.includes(describe(key,item))));
        if (key === "voceados") {
          assert.ok(!item.announced && item.note && item.stage);
          assert.equal(typeof item.outgoing, "boolean");
        }
      }
    }
  }
  assert.deepEqual(filterClubs("", true, "voceados"), []);
  assert.equal(filterClubs("ureña", false, "voceados")[0].id, "uni");
  assert.equal(filterClubs("tapia", false, "voceados").length, 2);
  assert.deepEqual(filterClubs("Carrillo", false, "altas"), []);
  assert.equal(filterClubs("Estrada", false, "voceados").filter(c => c.moves[0].outgoing).length, 0);
});

test("reports, transfers, loans, returns and retirements retain the correct direction", () => {
  const lookup = (id,category,player) => clubs.find(c => c.id === id)[category].find(m => m.player === player);
  assert.equal(lookup("uni","altas","Jhonny Vidales").source.url, lookup("mel","bajas","Jhonny Vidales").source.url);
  assert.equal(lookup("uni","voceados","Jhonny Vidales"), undefined);
  assert.equal(lookup("uni","bajas","Aldo Corzo").kind, "Retiro");
  assert.equal(lookup("jpi","bajas","Álvaro Rojas").kind, "Fin de préstamo");
  assert.equal(lookup("cri","bajas","Flavio Alcedo").kind, "Préstamo");
  assert.equal(lookup("com","bajas","Flavio Alcedo").to, "Sporting Cristal");
  assert.equal(lookup("cie","altas","Flavio Alcedo").from, "Sporting Cristal");
  assert.ok(filterClubs("", true, "bajas").flatMap(c => c.moves).every(m => m.announced));
});

test("market tabs preserve the final 2026 standings followed by promoted clubs", () => {
  const order = [...seasonTable("acumulada").teams.slice(0,16).map(t => t.id), "man", "usm"];
  assert.deepEqual(clubs.map(c => c.id), order);
  for (const category of Object.keys(categories)) {
    const ids = filterClubs("", false, category).map(c => c.id);
    assert.deepEqual(ids, order.filter(id => ids.includes(id)));
  }
});
