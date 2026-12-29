import { clubs } from "@/data/market2027.mjs";
import { fresh, fromMatch, restore } from "./board";
import { elevens } from "./elevens";

// Explicit links from each historical XI to market records. Avoid inferring
// identity by surname alone (e.g. the two Tapias in Grau).
const links: Record<string, Record<string, string>> = {
  ali: { Antoni: "Mateo Antoni" },
  uni: { Fara: "Caín Fara", Rivera: "José Rivera" },
  mel: { Vidales: "Jhonny Vidales" },
  gar: { Canales: "Erick Canales" },
  cri: { Távara: "Martín Távara" },
  shu: { Carabaño: "Diego Carabaño", Magallanes: "Piero Magallanes" },
  cus: { Silva: "Nicolás Silva" },
  cie: { Bandiera: "Neri Bandiera", Martinich: "Marcos Martinich" },
  aas: {
    Lupú: "Hernán Lupú",
    Gordillo: "Anthony Gordillo",
    Prieto: "Daniel Prieto",
    Ingratti: "José María Ingratti",
    Molina: "Jairo Molina",
  },
  cha: { Palomino: "Jorge Palomino" },
  sba: {
    Illanes: "Federico Illanes",
    Nolasco: "Jeferson Nolasco",
    Loyola: "Nilson Loyola",
    Alfani: "Renzo Alfani",
    Díaz: "Rolando Díaz",
  },
  jpi: { Rojas: "Álvaro Rojas", Ancajima: "Hugo Ancajima" },
  com: {
    Arias: "Alexis Arias",
    Cossio: "Alexis Cossio",
    Guzmán: "Piero Guzmán",
    Olivares: "Jean Carlo Olivares",
  },
  gra: { "I. Tapia": "Ignacio Tapia" },
  moq: { Grados: "Carlos Grados", Lastre: "Édgar Lastre", Chávez: "Nicolás Chávez" },
  adt: { Lucumí: "Juan David Lucumí" },
};
export function teamDraft(id: string) {
  const club = clubs.find((c) => c.id === id);
  if (!club || !Object.hasOwn(elevens, id)) return null;
  const base = elevens[id];
  const board = fromMatch(id, base);
  const rows = board.players.map((p) => {
    const full = links[id]?.[p.name];
    const exit = full ? club.bajas.find((m) => m.player === full) : undefined;
    return { ...p, exit };
  });
  board.players = rows.map(({ exit, ...p }) => (exit?.announced ? { ...p, name: "" } : p));
  return { base, rows, board, signings: club.altas.filter((m) => m.announced) };
}
export const boardKey = (id: string) => (id ? "liga1calc:pizarra:2027:" + id : "pizarra-state");
export function loadTeamDraft(id: string, raw: string | null) {
  const board = teamDraft(id)?.board ?? (id && elevens[id] ? fromMatch(id, elevens[id]) : fresh());
  if (!raw) return board;
  const saved = restore(raw);
  return saved.team === board.team ? saved : board;
}
