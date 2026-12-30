import { test } from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../src/data/market2027.mjs";
import { posts, forMove, selectPosts, radar, radarTeams, sourceCount, regional } from "../src/data/xPosts2027.mjs";

test("every X post has a unique public link, a supporting article and a relevant club record", () => {
  assert.equal(new Set(posts.map(p => p.id)).size, posts.length);
  for (const p of posts) {
    assert.match(p.url, /^https:\/\/x\.com\/\w+\/status\/\d+$/);
    assert.ok(p.author && p.context && p.player && Object.keys(p.clubs).length);
    assert.ok(p.article.startsWith("https://"));
    assert.ok(Number.isFinite(Date.parse(p.date)));
    for (const [club,key] of Object.entries(p.clubs)) {
      const entries = clubs.find(c => c.id === club)[key];
      assert.ok(entries.some(m => m.player === p.player), p.player);
    }
  }
});

test("author, team, and player filters respect the destination of each rumor", () => {
  assert.equal(selectPosts("ali", "CHELONETA10").length, 3);
  assert.deepEqual(selectPosts("uni", "kevin23pacheco"), []);
  assert.equal(forMove("usm", "voceados", "Jean Pierre Archimbaud").length, 0);
  assert.equal(forMove("mel", "altas", "Jean Pierre Archimbaud")[1].handle,"CHELONETA10");
  assert.deepEqual(forMove("ali", "altas", "André Carrillo"), []);
  assert.equal(forMove("ali", "voceados", "André Carrillo")[0].official, false);
  assert.equal(selectPosts("uni")[0].handle, "Universitario");
  assert.deepEqual(forMove("uni", "altas", "Jhonny Vidales").map(p => p.official), [true, false, true]);
});

test("radar covers all approved club channels with an official account and deduplicated independent sources", () => {
  const original = ["uni", "ali", "mel", "cri", "cie", "sba"];
  assert.deepEqual(new Set(radarTeams),new Set([...original,"gar","cus","adt","gra","aas","usm","man","shu","com"]));
  const all = new Set();
  for (const id of radarTeams) {
    const list = radar[id];
    const teamPosts = selectPosts(id);
    if (original.includes(id)) assert.ok(teamPosts.length > 0);
    assert.equal(list.filter(source => source.type === "Club").length, 1);
    assert.equal(new Set(list.map(s => s.handle.toLowerCase())).size, list.length);
    for (const source of list) {
      assert.ok(source.name && source.reason);
      assert.match(source.profile, /^https:\/\/x\.com\/\w+$/);
      if (source.evidence) assert.equal(new URL(source.evidence).protocol, "https:");
      if (source.type === "Club") {
        if (original.includes(id)) assert.ok(teamPosts.some(p => p.official && p.handle === source.handle));
        assert.equal(list[0],source);
      } else all.add(source.handle.toLowerCase());
    }
  }
  for (const s of regional) all.add(s.handle.toLowerCase());
  assert.equal(all.size,sourceCount);
  assert.equal(sourceCount,30);
});

test("cross-club sources return only posts relevant to the selected club", () => {
  assert.deepEqual(selectPosts("sba", "MacedoJeronimo").map(p => p.player), ["Ariel Muñoz","Carlos Solís"]);
  assert.deepEqual(selectPosts("mel", "MacedoJeronimo").map(p => p.player), ["Oswaldo Valenzuela"]);
  assert.deepEqual(selectPosts("cie", "MacedoJeronimo"), []);
  assert.ok(selectPosts("cri", "Denilson_Jarde").some(p => p.player === "Alec Deneumostier"));
  assert.equal(selectPosts("cie", "Club_Cienciano").length, 2);
  assert.ok(selectPosts().every((p,i,list) => !i || p.date <= list[i-1].date));
});

test("official evidence must come from the club on that side of the move", () => {
  const moves = (id,category,name) => clubs.find(c => c.id === id)[category].find(m => m.player===name);
  const arrival = moves("mel","altas","Piero Magallanes");
  assert.equal(arrival.announced,true);
  assert.equal(arrival.officialPost.url,"https://x.com/MelgarOficial/status/2129253270954623015");
  assert.equal(moves("shu","bajas","Piero Magallanes").officialPost,undefined);
  assert.equal(moves("uni","altas","Jhonny Vidales").officialPost.label,"@Universitario");
  assert.equal(moves("mel","bajas","Jhonny Vidales").officialPost.label,"@MelgarOficial");
  assert.equal(moves("ali","voceados","André Carrillo").officialPost,undefined);
  for (const p of posts.filter(p=>p.official)) {
    const matching = Object.entries(p.clubs).filter(([id,category]) =>
      moves(id,category,p.player)?.officialPost?.url === p.url);
    assert.equal(matching.length,1);
  }
});

test("Archimbaud has one confirmed departure and a separately confirmed arrival",()=>{
 const player="Jean Pierre Archimbaud";
 const ali=clubs.find(c=>c.id==="ali");
 assert.ok(!ali.voceados.some(m=>m.player===player));
 const exits=ali.bajas.filter(m=>m.player===player);
 assert.equal(exits.length,1);
 assert.equal(exits[0].to,"FBC Melgar");
 assert.equal(exits[0].announced,true);
 assert.equal(exits[0].officialPost.url,"https://x.com/ClubALoficial/status/2137713451585638404");
 assert.equal(forMove("ali","bajas",player).filter(p=>p.official).length,1);
 assert.equal(forMove("mel","altas",player)[0].handle,"MelgarOficial");
 for(const id of ["usm","mel"])assert.ok(!clubs.find(c=>c.id===id).voceados.some(m=>m.player===player));
});
