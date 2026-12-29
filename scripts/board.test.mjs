import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  arrange,
  fromMatch,
  exchange,
  replace,
  restore,
  schemes,
} from "../src/components/pizarra/board.ts";
import { elevens } from "../src/components/pizarra/elevens.ts";
import { clubs } from "../src/data/market2027.mjs";

test("all market clubs have an attributed historical reference with eleven distinct players", () => {
  for (const c of clubs) assert.ok(elevens[c.id], c.id);
  for (const [id, match] of Object.entries(elevens)) {
    assert.equal(match.lineup.split("|").length, 11);
    const b = fromMatch(id, match);
    assert.match(match.source, /^https:\/\//);
    assert.equal(new Set(b.players.map((p) => p.name)).size, 11);
    assert.equal(b.players[0].role, "POR");
    const numbers = b.players.map((p) => p.number).filter(Boolean);
    assert.equal(numbers.length, new Set(numbers).size);
    assert.deepEqual(restore(JSON.stringify(b)), b);
  }
});
test("switching any formation retains the XI, substitutes and annotations", () => {
  let b = fromMatch("ali", elevens.ali);
  b.marks = [
    {
      type: "arrow",
      points: [
        { x: 5, y: 30 },
        { x: 20, y: 50 },
      ],
      color: "#ffed62",
    },
  ];
  b.ball = { x: 28, y: 44 };
  b = replace(b, 6, { name: "Wilder Cartagena" });
  for (const f of schemes) {
    const n = arrange(b, f);
    assert.equal(n.players.length, 11);
    assert.equal(new Set(n.players.map((p) => p.x + "," + p.y)).size, 11);
    assert.deepEqual(
      n.players.map((p) => [p.name, p.number]),
      b.players.map((p) => [p.name, p.number]),
    );
    assert.deepEqual(n.bench, b.bench);
    assert.deepEqual(n.marks, b.marks);
    assert.deepEqual(n.ball, b.ball);
    assert.deepEqual(restore(JSON.stringify(n)).players, n.players);
  }
});
test("sending a player to the bench and back keeps names and positions consistent", () => {
  const b = fromMatch("uni", elevens.uni);
  const away = replace(b, 0, { name: "" });
  assert.equal(away.players[0].name, "");
  const back = replace(away, 0, away.bench[0]);
  assert.equal(back.bench.length, 0);
  assert.deepEqual(back.players, b.players);
  assert.deepEqual(exchange(exchange(b, 1, 6), 1, 6), b);
});
test("a legacy lineup can be opened and damaged local storage is safe", () => {
  const { formation, players } = fresh();
  players[2].name = "Personalizado";
  players[2].x = 22;
  assert.equal(restore(JSON.stringify({ formation, players })).players[2].name, "Personalizado");
  for (const raw of ["{", "null", '{"formation":"4-3-3","players":[]}', '{"formation":"toString"}']) {
    assert.deepEqual(restore(raw), fresh());
  }
});
