import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixtures2026, seasonTable, schedule, outcomes, playoffs } from '../src/data/archive2026.mjs';
import { archiveRoutes, teamsById } from '../src/data/seoRoutes.mjs';

test('306 unique home/away fixtures in 34 complete rounds', () => {
  assert.equal(new Set(fixtures2026.map(m => m.homeId + ':' + m.awayId)).size, 306);
  for (const rounds of Object.values(schedule)) {
    assert.equal(rounds.length, 17);
    for (const round of rounds) {
      assert.deepEqual(round.flatMap(([h,,,a]) => [h, a]).sort(), Object.keys(teamsById).sort());
    }
  }
  assert.equal(new Set(archiveRoutes.map(r => r.path)).size, 52);
  for (const r of archiveRoutes.filter(r => r.round)) assert.equal(r.sections[0].paragraphs.length, 9);
});

test('final Liga1 aggregate including all sanctions, in published order', () => {
  // https://liga1.pe/tabla-de-posiciones/ – 27 Dec 2026, PJ PG PE PP GF GC Pts DG
  const table = seasonTable('acumulada');
  assert.deepEqual([table.rounds, table.matches, table.goals, table.average.toFixed(2)], [34,306,869,'25.56']);
  assert.deepEqual(table.teams.map(t => [t.id,t.played,t.won,t.drawn,t.lost,t.goalsFor,t.goalsAgainst,t.points,t.goalDifference]), [
    ["ali",34,21,9,4,59,24,72,35],
    ["uni",34,17,10,7,60,43,61,17],
    ["mel",34,16,10,8,57,39,58,18],
    ["gar",34,16,8,10,52,37,56,15],
    ["cri",34,16,6,12,67,49,54,18],
    ["shu",34,16,5,13,52,50,53,2],
    ["cus",34,16,4,14,48,49,52,-1],
    ["cie",34,15,5,14,55,50,50,5],
    ["aas",34,14,8,12,50,49,50,1],
    ["cha",34,13,9,12,43,57,48,-14],
    ["sba",34,12,11,11,40,38,43,2],
    ["jpi",34,11,9,14,50,61,42,-11],
    ["com",34,8,14,12,47,50,38,-3],
    ["gra",34,10,7,17,33,43,37,-10],
    ["moq",34,8,9,17,29,49,33,-20],
    ["adt",34,7,12,15,38,50,32,-12],
    ["fcc",34,8,7,19,46,70,29,-24],
    ["utc",34,6,9,19,43,61,17,-18],
  ]);
});

test('separate phases, cups and playoffs', () => {
  for (const [phase, leader, goals] of [['apertura','ali',403],['clausura','shu',466]]) {
    const table = seasonTable(phase);
    assert.deepEqual([table.teams[0].id, table.goals, table.matches, table.rounds], [leader,goals,153,17]);
    assert.equal(table.teams.find(t => t.id === 'utc').deduction, 5);
    assert.equal(table.teams.find(t => t.id === 'sba').deduction, 0);
  }
  assert.deepEqual(outcomes.libertadores, ['ali','uni','shu','mel']);
  assert.deepEqual(outcomes.sudamericana, ['cri','gar','cus','cie']);
  assert.deepEqual(outcomes.descenso, ['fcc','utc']);
  assert.equal(playoffs.flatMap(p => p.legs).length, 4);
  assert.deepEqual(playoffs[1].penalties, [6,5]);
});
