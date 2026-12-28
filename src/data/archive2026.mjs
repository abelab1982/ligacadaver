// Regular season, grouped by official round (including rescheduled games).
// [home club, home goals, away goals, away club]. Cross-checked against
// https://rsssf.org/tablesp/peru2026.html and https://liga1.pe/tabla-de-posiciones/
export const schedule = {
  apertura: [
    // Fecha 1
    [["jpi",3,3,"fcc"], ["aas",1,0,"cus"], ["mel",2,0,"cie"], ["utc",2,0,"gra"], ["gar",1,1,"cri"], ["shu",1,2,"ali"], ["uni",2,0,"adt"], ["sba",1,1,"cha"], ["com",1,0,"moq"]],
    // Fecha 2
    [["cus",1,1,"uni"], ["adt",1,0,"sba"], ["ali",2,1,"com"], ["cie",6,1,"jpi"], ["gra",0,0,"shu"], ["cri",1,2,"mel"], ["fcc",1,1,"gar"], ["cha",1,0,"aas"], ["moq",2,3,"utc"]],
    // Fecha 3
    [["jpi",0,2,"cri"], ["aas",0,0,"ali"], ["mel",4,0,"moq"], ["utc",1,0,"cus"], ["gar",1,0,"adt"], ["shu",2,0,"fcc"], ["uni",2,1,"cie"], ["sba",1,0,"gra"], ["com",1,1,"cha"]],
    // Fecha 4
    [["cus",3,1,"com"], ["adt",2,2,"utc"], ["ali",1,0,"sba"], ["cie",1,1,"aas"], ["gra",1,2,"jpi"], ["cri",2,2,"uni"], ["fcc",3,1,"mel"], ["cha",3,2,"shu"], ["moq",1,0,"gar"]],
    // Fecha 5
    [["jpi",2,1,"cus"], ["aas",0,0,"adt"], ["mel",1,2,"cha"], ["utc",0,1,"ali"], ["gar",2,3,"cie"], ["shu",2,1,"cri"], ["uni",1,0,"fcc"], ["sba",0,0,"moq"], ["com",3,1,"gra"]],
    // Fecha 6
    [["cus",1,0,"gar"], ["adt",2,3,"jpi"], ["ali",3,1,"mel"], ["cie",3,1,"sba"], ["gra",1,0,"fcc"], ["cri",3,1,"aas"], ["cha",3,1,"uni"], ["moq",2,1,"shu"], ["com",1,2,"utc"]],
    // Fecha 7
    [["cus",1,2,"cie"], ["jpi",2,3,"cha"], ["aas",3,0,"moq"], ["mel",0,0,"gra"], ["gar",1,1,"ali"], ["shu",0,1,"adt"], ["cri",3,0,"sba"], ["uni",2,0,"utc"], ["fcc",3,4,"com"]],
    // Fecha 8
    [["adt",1,1,"mel"], ["utc",1,1,"aas"], ["ali",2,0,"jpi"], ["cie",3,0,"fcc"], ["gra",0,0,"gar"], ["cha",3,2,"cri"], ["sba",3,0,"shu"], ["moq",1,2,"cus"], ["com",0,0,"uni"]],
    // Fecha 9
    [["jpi",2,1,"utc"], ["aas",2,2,"gra"], ["mel",1,3,"cus"], ["cie",3,2,"adt"], ["gar",3,2,"sba"], ["shu",1,1,"com"], ["cri",1,2,"moq"], ["uni",1,0,"ali"], ["fcc",0,1,"cha"]],
    // Fecha 10
    [["cus",1,0,"fcc"], ["adt",0,1,"ali"], ["utc",2,2,"shu"], ["gra",4,1,"cri"], ["uni",4,1,"gar"], ["cha",1,0,"cie"], ["sba",1,3,"mel"], ["moq",3,0,"jpi"], ["com",1,0,"aas"]],
    // Fecha 11
    [["jpi",2,2,"com"], ["aas",0,1,"sba"], ["mel",2,1,"uni"], ["ali",8,0,"cus"], ["cie",2,1,"moq"], ["shu",2,1,"gar"], ["cri",3,2,"utc"], ["fcc",2,2,"adt"], ["cha",2,0,"gra"]],
    // Fecha 12
    [["cus",2,1,"shu"], ["adt",4,0,"cha"], ["utc",2,2,"cie"], ["gar",1,0,"mel"], ["gra",0,1,"ali"], ["uni",1,2,"aas"], ["sba",1,1,"jpi"], ["moq",2,1,"fcc"], ["com",1,0,"cri"]],
    // Fecha 13
    [["jpi",1,4,"uni"], ["aas",4,1,"shu"], ["adt",1,0,"gra"], ["mel",2,0,"utc"], ["ali",2,1,"moq"], ["cie",1,0,"com"], ["cri",2,2,"cus"], ["fcc",3,2,"sba"], ["cha",0,1,"gar"]],
    // Fecha 14
    [["cus",1,1,"cha"], ["utc",1,2,"fcc"], ["ali",1,1,"cri"], ["gar",2,1,"aas"], ["shu",2,1,"jpi"], ["gra",1,2,"cie"], ["sba",0,0,"uni"], ["moq",2,2,"adt"], ["com",1,1,"mel"]],
    // Fecha 15
    [["jpi",0,2,"aas"], ["adt",2,0,"com"], ["mel",4,1,"shu"], ["cie",0,1,"ali"], ["gar",2,0,"utc"], ["uni",0,1,"gra"], ["fcc",3,1,"cri"], ["cha",1,0,"moq"], ["sba",1,0,"cus"]],
    // Fecha 16
    [["cus",1,0,"gra"], ["jpi",1,1,"mel"], ["aas",1,1,"fcc"], ["utc",0,0,"sba"], ["ali",3,0,"cha"], ["shu",2,2,"cie"], ["cri",2,1,"adt"], ["moq",0,0,"uni"], ["com",0,0,"gar"]],
    // Fecha 17
    [["adt",1,2,"cus"], ["mel",3,1,"aas"], ["cie",3,2,"cri"], ["gar",4,1,"jpi"], ["gra",1,0,"moq"], ["uni",2,1,"shu"], ["fcc",1,1,"ali"], ["cha",2,2,"utc"], ["sba",1,0,"com"]],
  ],
  clausura: [
    // Fecha 1
    [["fcc",2,2,"jpi"], ["cri",1,0,"gar"], ["cie",1,3,"mel"], ["moq",2,2,"com"], ["adt",1,2,"uni"], ["gra",3,1,"utc"], ["cus",4,1,"aas"], ["cha",1,0,"sba"], ["ali",2,1,"shu"]],
    // Fecha 2
    [["aas",3,1,"cha"], ["uni",2,1,"cus"], ["sba",2,0,"adt"], ["shu",2,0,"gra"], ["jpi",2,0,"cie"], ["mel",2,1,"cri"], ["utc",0,0,"moq"], ["com",2,2,"ali"], ["gar",2,1,"fcc"]],
    // Fecha 3
    [["cha",3,2,"com"], ["fcc",0,2,"shu"], ["gra",0,1,"sba"], ["cus",4,1,"utc"], ["ali",3,1,"aas"], ["cri",2,0,"jpi"], ["adt",0,1,"gar"], ["moq",0,0,"mel"], ["cie",2,0,"uni"]],
    // Fecha 4
    [["aas",1,0,"cie"], ["shu",1,1,"cha"], ["com",3,1,"cus"], ["uni",1,1,"cri"], ["utc",1,1,"adt"], ["jpi",0,0,"gra"], ["sba",1,1,"ali"], ["gar",2,0,"moq"], ["mel",2,4,"fcc"]],
    // Fecha 5
    [["gra",1,0,"com"], ["cus",2,0,"jpi"], ["adt",1,1,"aas"], ["cha",0,3,"mel"], ["ali",1,0,"utc"], ["cri",4,1,"shu"], ["moq",1,1,"sba"], ["fcc",2,3,"uni"], ["cie",0,0,"gar"]],
    // Fecha 6
    [["fcc",1,3,"gra"], ["aas",3,1,"cri"], ["shu",0,2,"moq"], ["utc",1,3,"com"], ["jpi",5,1,"adt"], ["gar",4,1,"cus"], ["sba",5,1,"cie"], ["mel",1,1,"ali"], ["uni",3,0,"cha"]],
    // Fecha 7
    [["com",2,3,"fcc"], ["cha",3,4,"jpi"], ["utc",2,4,"uni"], ["ali",0,1,"gar"], ["moq",1,4,"aas"], ["adt",1,3,"shu"], ["sba",1,0,"cri"], ["cie",1,2,"cus"], ["gra",1,0,"mel"]],
    // Fecha 8
    [["fcc",2,5,"cie"], ["aas",3,2,"utc"], ["shu",2,1,"sba"], ["cus",2,0,"moq"], ["uni",2,2,"com"], ["cri",5,0,"cha"], ["gar",4,2,"gra"], ["jpi",1,1,"ali"], ["mel",3,0,"adt"]],
    // Fecha 9
    [["utc",1,2,"jpi"], ["cus",0,1,"mel"], ["cha",1,2,"fcc"], ["com",0,1,"shu"], ["ali",1,2,"uni"], ["moq",1,2,"cri"], ["sba",1,0,"gar"], ["gra",3,1,"aas"], ["adt",2,1,"cie"]],
    // Fecha 10
    [["aas",2,1,"com"], ["ali",2,0,"adt"], ["fcc",1,2,"cus"], ["cri",3,1,"gra"], ["gar",4,0,"uni"], ["mel",1,1,"sba"], ["shu",3,2,"utc"], ["jpi",4,0,"moq"], ["cie",1,1,"cha"]],
    // Fecha 11
    [["moq",0,2,"cie"], ["gra",0,0,"cha"], ["gar",0,1,"shu"], ["adt",0,0,"fcc"], ["com",1,1,"jpi"], ["uni",2,2,"mel"], ["utc",0,1,"cri"], ["sba",1,3,"aas"], ["cus",1,2,"ali"]],
    // Fecha 12
    [["shu",2,1,"cus"], ["cha",2,1,"adt"], ["jpi",2,0,"sba"], ["mel",4,2,"gar"], ["ali",3,1,"gra"], ["cri",4,2,"com"], ["fcc",0,1,"moq"], ["aas",1,4,"uni"], ["cie",1,0,"utc"]],
    // Fecha 13
    [["utc",1,2,"mel"], ["gra",1,1,"adt"], ["shu",4,1,"aas"], ["cus",3,1,"cri"], ["uni",3,0,"jpi"], ["com",3,1,"cie"], ["moq",0,1,"ali"], ["sba",4,2,"fcc"], ["gar",4,1,"cha"]],
    // Fecha 14
    [["jpi",2,0,"shu"], ["adt",2,0,"moq"], ["fcc",1,3,"utc"], ["aas",3,2,"gar"], ["cie",3,0,"gra"], ["cha",0,1,"cus"], ["cri",3,2,"ali"], ["mel",1,1,"com"], ["uni",2,2,"sba"]],
    // Fecha 15
    [["aas",1,0,"jpi"], ["moq",0,0,"cha"], ["cus",0,1,"sba"], ["gra",1,3,"uni"], ["shu",2,0,"mel"], ["utc",2,3,"gar"], ["cri",5,0,"fcc"], ["com",2,2,"adt"], ["ali",1,0,"cie"]],
    // Fecha 16
    [["gra",3,0,"cus"], ["adt",1,1,"cri"], ["fcc",2,0,"aas"], ["mel",2,1,"jpi"], ["cie",1,2,"shu"], ["cha",1,1,"ali"], ["sba",0,0,"utc"], ["gar",0,0,"com"], ["uni",2,2,"moq"]],
    // Fecha 17
    [["com",3,3,"sba"], ["jpi",2,2,"gar"], ["utc",5,3,"cha"], ["cus",2,2,"adt"], ["moq",2,1,"gra"], ["aas",1,1,"mel"], ["ali",5,0,"fcc"], ["shu",4,1,"uni"], ["cri",4,1,"cie"]],
  ],
};

export const playoffs = [
  { stage: 'Semifinal', legs: [['shu', 0, 0, 'uni'], ['uni', 3, 1, 'shu']] },
  { stage: 'Final', legs: [['uni', 0, 1, 'ali'], ['ali', 0, 1, 'uni']], penalties: [6, 5] },
];

// Official adjustments, see https://liga1.pe/tabla-de-posiciones/.
// Phase sanctions carry into the aggregate once. Aggregate-only sanctions
// must not reduce the standings of either short tournament.
export const sanctions = [
  { id: 'utc', phase: 'apertura', points: 5, resolutions: '14 y 15' },
  { id: 'utc', phase: 'clausura', points: 5, resolutions: '11 y 12' },
  { id: 'adt', phase: 'acumulada', points: 1, resolutions: '080' },
  { id: 'fcc', phase: 'acumulada', points: 2, resolutions: '081 y 092' },
  { id: 'sba', phase: 'acumulada', points: 4, resolutions: '082 y 088' },
];

// Actual CONMEBOL entrants, not positional bands.
export const outcomes = {
  libertadores: ['ali', 'uni', 'shu', 'mel'],
  sudamericana: ['cri', 'gar', 'cus', 'cie'],
  descenso: ['fcc', 'utc'],
};

export const fixtures2026 = Object.entries(schedule).flatMap(([phase, rounds]) =>
  rounds.flatMap((matches, index) => matches.map(([homeId, homeScore, awayScore, awayId]) => ({
    id: `2026-${phase}-${homeId}-${awayId}`, phase, round: index + 1,
    homeId, homeScore, awayScore, awayId,
  })))
);

export function seasonTable(phase) {
  const fixtures = fixtures2026.filter(m => phase === 'acumulada' || m.phase === phase);
  const rows = new Map();
  const record = (id, gf, ga) => {
    if (!rows.has(id)) rows.set(id, {
      id, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0,
      goalDifference: 0, deduction: 0, points: 0,
    });
    const row = rows.get(id);
    row.played++;
    row[gf > ga ? 'won' : gf < ga ? 'lost' : 'drawn']++;
    row.goalsFor += gf;
    row.goalsAgainst += ga;
    row.goalDifference += gf - ga;
    row.points += gf > ga ? 3 : gf === ga ? 1 : 0;
  };
  for (const m of fixtures) {
    record(m.homeId, m.homeScore, m.awayScore);
    record(m.awayId, m.awayScore, m.homeScore);
  }
  for (const item of sanctions) {
    if (phase !== 'acumulada' && item.phase !== phase) continue;
    const row = rows.get(item.id);
    row.deduction += item.points;
    row.points -= item.points;
  }
  const teams = [...rows.values()].sort((a, b) =>
    b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor);
  const rounds = new Set(fixtures.map(m => m.phase + ':' + m.round)).size;
  const goals = teams.reduce((total, team) => total + team.goalsFor, 0);
  return { teams, rounds, matches: fixtures.length, goals, average: goals / rounds };
}
