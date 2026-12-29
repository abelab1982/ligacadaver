export type Point = { x: number; y: number };
export type Player = { name: string; number?: number };
export type Slot = Point & Player & { role: string };
export type Mark = { type: "arrow" | "pen"; points: Point[]; color: string };
export type Board = {
  formation: string;
  players: Slot[];
  bench: Player[];
  team: string;
  color: string;
  marks: Mark[];
  ball?: Point;
  source?: string;
  hidden?: boolean;
};
export const roles: Record<string, string> = {
  POR: "Arquero",
  LI: "Lateral izq.",
  LD: "Lateral der.",
  DFC: "Central",
  CAI: "Carrilero izq.",
  CAD: "Carrilero der.",
  MCD: "Pivote",
  MC: "Volante",
  MI: "Volante izq.",
  MD: "Volante der.",
  MCO: "Enganche",
  EI: "Extremo izq.",
  ED: "Extremo der.",
  DC: "Delantero",
};
const back = ["LI", "DFC", "DFC", "LD"],
  three = ["DFC", "DFC", "DFC"],
  five = ["CAI", ...three, "CAD"];
const mid = ["MC", "MCD", "MC"],
  wide = ["MI", "MC", "MC", "MD"],
  front = ["EI", "DC", "ED"];
const shapes: Record<string, string[][]> = {
  "4-3-3": [back, mid, front],
  "4-4-2": [back, wide, ["DC", "DC"]],
  "4-2-3-1": [back, ["MCD", "MCD"], ["EI", "MCO", "ED"], ["DC"]],
  "3-5-2": [three, ["CAI", ...mid, "CAD"], ["DC", "DC"]],
  "3-4-3": [three, wide, front],
  "5-3-2": [five, mid, ["DC", "DC"]],
  "4-1-4-1": [back, ["MCD"], wide, ["DC"]],
  "3-4-2-1": [three, wide, ["MCO", "MCO"], ["DC"]],
  "5-4-1": [five, wide, ["DC"]],
  "4-3-1-2": [back, mid, ["MCO"], ["DC", "DC"]],
};
export const schemes = Object.keys(shapes);
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export const keyOf = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export function shape(formation: string) {
  const rows = shapes[formation];
  const heights = rows.length === 3 ? [69, 44, 16] : [71, 54, 34, 14];
  return [
    { x: 50, y: 88, role: "POR" },
    ...rows.flatMap((row, k) =>
      row.map((role, i) => {
        const x = 50 + (i - (row.length - 1) / 2) * [0, 0, 32, 31, 24, 19.5][row.length];
        const bend =
          role === "MCD" && row.length > 2
            ? 5
            : role === "DC" && row.length === 3
              ? -3
              : role === "DFC" && row.length > 3
                ? 3
                : role === "MCO" && row.length === 3
                  ? -3
                  : 0;
        return { x, y: heights[k] + bend, role };
      }),
    ),
  ];
}
export function fresh(formation = "4-3-3", team = ""): Board {
  const numbers = [1, 3, 4, 5, 2, 8, 6, 10, 11, 9, 7];
  return {
    formation,
    team,
    color: "",
    bench: [],
    marks: [],
    players: shape(formation).map((p, i) => ({ ...p, name: "", number: numbers[i] })),
  };
}
export function arrange(b: Board, formation: string): Board {
  return {
    ...b,
    hidden: false,
    formation,
    players: shape(formation).map((slot, i) => ({ ...b.players[i], ...slot })),
  };
}
export function exchange(b: Board, i: number, j: number): Board {
  return {
    ...b,
    players: b.players.map((p, k) => {
      if (k !== i && k !== j) return p;
      const { name, number } = b.players[k === i ? j : i];
      return { ...p, name, number };
    }),
  };
}
export function replace(b: Board, i: number, incoming: Player): Board {
  const out = b.players[i];
  const bench = b.bench.filter((p) => keyOf(p.name) !== keyOf(incoming.name));
  if (out.name && keyOf(out.name) !== keyOf(incoming.name))
    bench.unshift({ name: out.name, number: out.number });
  const number =
    incoming.number && !b.players.some((p, k) => k !== i && p.number === incoming.number)
      ? incoming.number
      : out.number;
  return {
    ...b,
    hidden: false,
    bench,
    players: b.players.map((p, k) => (i === k ? { ...p, name: incoming.name, number } : p)),
  };
}
function point(p: Point) {
  return (
    p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100
  );
}
function player(p: Player) {
  return (
    p &&
    typeof p.name === "string" &&
    p.name.length <= 100 &&
    (p.number == null || (Number.isInteger(p.number) && p.number >= 0 && p.number <= 99))
  );
}
export function restore(json: string | null): Board {
  try {
    const raw = JSON.parse(json || "null");
    if (!raw || !schemes.includes(raw.formation) || raw.players?.length !== 11) return fresh();
    const b = fresh(raw.formation);
    const legacy = !Array.isArray(raw.marks);
    if (!raw.players.every((p: Slot) => player(p) && point(p))) return b;
    b.players = b.players.map((slot, i) => {
      const p = raw.players[i];
      const empty = legacy && p.name === p.role && !p.number;
      return {
        ...slot,
        x: clamp(p.x, 10, 90),
        y: clamp(p.y, 7, 91),
        name: empty ? "" : p.name,
        number: empty ? slot.number : p.number || undefined,
      };
    });
    if (Array.isArray(raw.bench) && raw.bench.every(player)) b.bench = raw.bench;
    if (typeof raw.team === "string" && /^[a-z]{3}$/.test(raw.team)) b.team = raw.team;
    if (typeof raw.hidden === "boolean") b.hidden = raw.hidden;
    if (raw.source === "Base 2026") b.source = raw.source;
    if (/^#[\da-f]{6}$/i.test(raw.color)) b.color = raw.color;
    if (point(raw.ball)) b.ball = raw.ball;
    if (!legacy)
      b.marks = raw.marks.filter(
        (m: Mark) =>
          m &&
          ["pen", "arrow"].includes(m.type) &&
          /^#[\da-f]{6}$/i.test(m.color) &&
          Array.isArray(m.points) &&
          m.points.length >= 2 &&
          m.points.every(point),
      );
    return b;
  } catch {
    return fresh();
  }
}

export function fromMatch(id: string, base: { formation: string; lineup: string }) {
  const b = fresh(base.formation, id);
  const rows = base.lineup.split("|");
  b.players = b.players.map((p, i) => {
    const entry = rows[i].match(/^(?:(\d+) )?(.+)$/)!;
    return { ...p, name: entry[2], number: Number(entry[1]) || undefined };
  });
  b.source = "Base 2026";
  return b;
}
