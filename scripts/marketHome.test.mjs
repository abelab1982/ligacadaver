import test from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../src/data/market2027.mjs";
import { selectPosts } from "../src/data/xPosts2027.mjs";
import {
  snapshot,
  previousVisit,
  newsFeed,
  newsKey,
  nextMatches,
  highlights,
} from "../src/lib/marketNews.mjs";
import { activity } from "../src/lib/audience.mjs";

const posts = selectPosts();
const data = snapshot(clubs, posts);
function storage() {
  const map = new Map();
  return { getItem: (k) => map.get(k) || null, setItem: (k, v) => map.set(k, v) };
}

test("first visits, identical visits and private browsing never flag existing records", () => {
  const s = storage();
  assert.equal(previousVisit(s), null);
  s.setItem(newsKey, "bad");
  assert.equal(previousVisit(s), null);
  s.setItem(newsKey, JSON.stringify(data));
  assert.deepEqual(previousVisit(s), data);
  assert.equal(
    previousVisit({
      getItem() {
        throw Error();
      },
    }),
    null,
  );
  for (const c of clubs) {
    const feed = newsFeed(clubs, posts, null, c.id);
    assert.ok(feed.every((n) => n.club.id === c.id && !n.fresh && n.url && n.source));
    if (!selectPosts(c.id).length) assert.ok(feed.every((n) => !n.date));
    assert.deepEqual(newsFeed(clubs, posts, data, c.id), feed);
  }
});
test("a new farewell and its corresponding departure count once, in the right club", () => {
  const arch = posts.find(
    (p) => p.official && p.player === "Jean Pierre Archimbaud" && p.clubs.ali === "bajas",
  );
  const prev = snapshot(
    clubs,
    posts.filter((p) => p !== arch),
  );
  delete prev.moves["ali/bajas/" + arch.player];
  const feed = newsFeed(clubs, posts, prev, "ali");
  assert.equal(feed.filter((n) => n.fresh).length, 1);
  assert.equal(feed[0].key, arch.id);
  assert.equal(feed[0].source, "@ClubALoficial");
  assert.ok(newsFeed(clubs, posts, prev, "uni").every((n) => !n.fresh));
});
test("a change in status is new even without a new X post, with no invented date", () => {
  const db = structuredClone(clubs);
  const c = db.find((c) => c.id === "uni");
  c.altas[0].announced = !c.altas[0].announced;
  const diff = newsFeed(db, posts, data, c.id).filter((n) => n.fresh);
  assert.equal(diff.length, 1);
  assert.equal(diff[0].date, null);
  assert.equal(diff[0].player, c.altas[0].player);
});
test("the previous radar baseline works, while the preview and full feed serve different purposes", () => {
  const s = storage();
  s.setItem("liga1calc:radar:2027", JSON.stringify(data.ids.slice(1)));
  const feed = newsFeed(clubs, posts, previousVisit(s));
  assert.equal(feed.length, posts.length);
  assert.equal(feed.filter((n) => n.fresh).length, 1);
  assert.equal(feed[0].key, posts[0].id);
  const preview = highlights([feed[0], feed[0], ...feed]);
  assert.equal(new Set(preview.map((n) => n.player)).size, 3);
});
test("the next three fixtures need publication and exclude finished games", () => {
  const sample = {
    names: { ali: "Alianza", uni: "Universitario" },
    stages: [{ id: "a", label: "Apertura" }],
    fixtures: [4, 1, 3, 2, 5].map((round) => ({
      id: String(round),
      stage: "a",
      round,
      homeId: "ali",
      awayId: "uni",
      ...(round === 1 ? { homeScore: 0, awayScore: 0 } : {}),
    })),
  };
  assert.deepEqual(nextMatches(sample, false, "ali"), []);
  assert.deepEqual(nextMatches(sample, true, "mel"), []);
  assert.deepEqual(
    nextMatches(sample, true, "uni").map((r) => r.round),
    [2, 3, 4],
  );
});
test("browser counts deduplicate daily in Lima, return windows require actual new entries", () => {
  const s = storage(),
    day = 86400000,
    first = Date.parse("2026-12-29T04:59:00Z");
  assert.deepEqual(activity(s, first, false, true), ["daily_browser"]);
  assert.deepEqual(activity(s, first, true, false), ["daily_favorite"]);
  assert.deepEqual(activity(s, first, true, true), []);
  assert.deepEqual(activity(s, first + 60000, true, true), ["daily_browser", "daily_favorite"]);
  assert.deepEqual(activity(s, first + day, true, false), []);
  assert.deepEqual(activity(s, first + day, true, true), ["return1"]);
  assert.deepEqual(activity(s, first + day, true, true), []);
  assert.deepEqual(activity(s, first + day * 7, false, true), ["daily_browser", "return7"]);
  assert.deepEqual(activity(s, first + day * 7 + 10, false, true), []);
  assert.deepEqual(
    activity(
      {
        getItem() {
          throw Error();
        },
      },
      first,
      true,
      true,
    ),
    [],
  );
});
