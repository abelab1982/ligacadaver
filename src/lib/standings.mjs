// A stage is one independent fixture list (a tournament or one group).
// Tables can combine multiple stages without counting a sanction twice.
const check = (ok, message) => { if (!ok) throw new Error(message); };
const score = value => Number.isSafeInteger(value) && value >= 0;
const unique = ids => ids.length > 0 && ids.every(id => typeof id === "string" && id.trim()) &&
  new Set(ids).size === ids.length;
export function validateSeason(s) {
  if (!s.published) {
    check(!s.fixtures.length, "No se admiten partidos sin publicar");
    return false;
  }
  check([s.basesUrl, s.fixtureUrl].every(url => /^https:\/\/.+/.test(url)), "Faltan fuentes");
  check(["win", "draw", "loss"].every(k => score(s.rules?.[k])), "Puntaje incompleto");
  check(unique(s.rules.order) && s.rules.order[0] === "points" &&
    s.rules.order.every(k => ["points","goalDifference","goalsFor","won"].includes(k)), "Desempate no implementado");
  check(unique(s.stages.map(g => g.id)) && unique(s.tables.map(t => t.id)), "Fases o tablas inválidas");
  check(unique(s.fixtures.map(f => f.id)), "Fixture vacío o ID duplicado");
  const slots = new Set();
  for (const g of s.stages) {
    check(unique(g.teams) && g.teams.every(id => Object.hasOwn(s.names, id) && s.names[id]), "Equipos inválidos");
    check(s.tables.some(t => t.stages.includes(g.id)), "Fase sin tabla");
  }
  for (const f of s.fixtures) {
    const group = s.stages.find(g => g.id === f.stage);
    check(group && score(f.round) && f.round > 0, "Fase o fecha inválida");
    for (const id of [f.homeId, f.awayId]) {
      const slot = JSON.stringify([f.stage, f.round, id]);
      check(group.teams.includes(id) && !slots.has(slot), "Equipo desconocido o repetido en la fecha");
      slots.add(slot);
    }
    check((f.homeScore == null && f.awayScore == null) ||
      (score(f.homeScore) && score(f.awayScore)), "Marcador incompleto");
  }
  for (const t of s.tables) {
    check(unique(t.stages) && t.stages.every(id => s.stages.some(g => g.id === id)), "Tabla sin fase válida");
    for (const a of t.adjustments) {
      check(members(s,t).includes(a.team) && Number.isSafeInteger(a.delta) && a.reason, "Ajuste inválido");
    }
  }
  return true;
}

function members(s, table) {
  return [...new Set(s.stages.filter(g => table.stages.includes(g.id)).flatMap(g => g.teams))];
}
export function standings(s, table, picks = new Map()) {
  const rows = new Map(members(s, table).map(id => [id, {
    id, played: 0, won: 0, points: 0, goalsFor: 0, goalDifference: 0,
  }]));
  function record(id, gf, ga) {
    const row = rows.get(id);
    row.played++;
    if (gf > ga) row.won++;
    row.goalsFor += gf;
    row.goalDifference += gf - ga;
    row.points += gf > ga ? s.rules.win : gf < ga ? s.rules.loss : s.rules.draw;
  }
  for (const f of s.fixtures) {
    if (!table.stages.includes(f.stage)) continue;
    const [h, a] = f.homeScore != null ? [f.homeScore, f.awayScore] : picks.get(f.id) ?? [];
    if (!score(h) || !score(a)) continue;
    record(f.homeId, h, a);
    record(f.awayId, a, h);
  }
  for (const {team, delta} of table.adjustments) rows.get(team).points += delta;
  const compare = (a,b) => {
    for (const key of s.rules.order) if (a[key] !== b[key]) return b[key] - a[key];
    return 0;
  };
  const result = [...rows.values()].sort(compare);
  // Do not invent a further tiebreaker or award a spot when teams are tied.
  let rank = 1;
  return result.map((row,i) => {
    if (i && compare(result[i-1],row)) rank = i + 1;
    return { ...row, rank };
  });
}
