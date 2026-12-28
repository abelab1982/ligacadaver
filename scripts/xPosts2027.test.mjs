import { test } from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../src/data/market2027.mjs";
import { posts, forMove, selectPosts } from "../src/data/xPosts2027.mjs";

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
  assert.equal(selectPosts("ali", "CHELONETA10").length, 2);
  assert.deepEqual(selectPosts("uni", "kevin23pacheco"), []);
  assert.equal(forMove("usm", "voceados", "Jean Pierre Archimbaud").length, 1);
  assert.deepEqual(forMove("mel", "voceados", "Jean Pierre Archimbaud"), []);
  assert.deepEqual(forMove("ali", "altas", "André Carrillo"), []);
  assert.equal(forMove("ali", "voceados", "André Carrillo")[0].official, false);
  assert.equal(selectPosts("uni")[0].handle, "Universitario");
  assert.deepEqual(forMove("uni", "altas", "Jhonny Vidales").map(p => p.official), [true, false, true]);
});
