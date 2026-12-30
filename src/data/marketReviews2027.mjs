import { posts, allSources } from "./xPosts2027.mjs";
import { evaluateMoves } from "../lib/marketRanking.mjs";

// Decisions are independent from the market tabs. For instance a completed
// departure from Melgar is not proof of an arrival at Universitario.
export const reviewedThrough = "29 dic 2026";
export const reviews = [
  {player: "Jhonny Vidales", destination: "uni", reports: ["2129247605733654586"], announcement: "2137349080842211502"},
  {player: "Alec Deneumostier", destination: "cri", reports: ["2129064483276337582"], announcement: "2133717585548263791"},
  {player: "Oswaldo Valenzuela", destination: "mel", reports: ["2125028294961795470"], announcement: "2127840296256115187"},
  {player: "Lucas Pratto", destination: "sba", reports: ["2131105472149385545"], announcement: "2136619752743150017"},
  {player: "Ariel Muñoz", destination: "sba", reports: ["2136540818500411647"]},
  {player: "Josué Estrada", destination: "usm", reports: ["2136837118005498087"]},
];

// Context-only reports remain visible with the reason for exclusion.
export const contextOnly = {
  "2135452380434927695": "Condiciones de salida explicadas por el club",
  "2133186076588073211": "Propuesta para negociar",
  "2130154302932930575": "Conversaciones reportadas",
  "2127224985349746873": "Negociación avanzada",
  "2132840960937570376": "Interés del club",
  "2124878871258427816": "Negociación pendiente",
  "2121338346743926813": "Posible retorno",
  "2133667953153577186": "Declaración de un dirigente",
  "2136675714229326075": "Oferta en evaluación",
  "2136502395018375516": "Interés del club",
  "2135519773458866217": "Acuerdo verbal pendiente de firma",
  "2135517601316888951": "Gestión de una cláusula",
  "2131111224284770348": "Negociación abierta",
};

export const reporters = new Set(allSources
  .filter(source => source.type === "Periodista").map(source => source.handle));
export const cases = evaluateMoves(posts, reviews, reporters);
