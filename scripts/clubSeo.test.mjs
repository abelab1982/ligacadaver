import { test } from "node:test";
import assert from "node:assert/strict";
import { clubs, marketPath, categories, statusOf } from "../src/data/market2027.mjs";
import { findRoute } from "../src/data/seoRoutes.mjs";

const profiles = clubs.map(c => findRoute(marketPath(c)));

test("the directory links to every distinct profile in league order", () => {
  const directory = findRoute("/");
  assert.deepEqual(directory.sections.map(s => s.link), profiles.map(r => r.path));
  assert.ok(directory.sections.every(s => s.paragraphs.length <= 2));
  for (const field of ["title", "heading", "description"]) {
    assert.equal(new Set(profiles.map(r => r[field])).size, clubs.length);
  }
  for (const route of [directory, ...profiles]) assert.match(route.lastmod, /^\d{4}-\d{2}-\d{2}$/);
});

test("each group preserves the original source and the distinction between reports and announcements", () => {
  for (const club of clubs) {
    const profile = findRoute(marketPath(club));
    assert.equal(profile.highlight.startsWith("Altas anunciadas"), club.altas.some(m => m.announced));
    assert.deepEqual(profile.groups.map(g => g.key), Object.keys(categories));
    for (const { key, entries } of profile.groups) {
      assert.deepEqual(entries.map(m => [m.player, m.status, m.source]),
        club[key].map(m => [m.player, statusOf(key, m), m.source]));
    }
  }
});

test("club navigation is reciprocal, including only applicable historical profiles", () => {
  for (const profile of profiles) {
    const links = new Set(profile.related.map(link => link.path));
    const archivePath = profile.path.replace("/2027/", "/historico/2026/");
    assert.equal(links.has(archivePath), Boolean(findRoute(archivePath)));
    assert.equal([...links].filter(path => path.startsWith("/2027/equipos/")).length, 2);
    for (const path of links) {
      assert.notEqual(path, profile.path);
      assert.ok(findRoute(path)?.related.some(link => link.path === profile.path), path);
    }
  }
});
