import { radar, posts, regional } from "./xPosts2027.mjs";
import { cases } from "./marketReviews2027.mjs";
import { ranking, minimumResolved } from "../lib/marketRanking.mjs";
import { clubs, cutoff, marketPath, categories, describe, statusOf } from "./market2027.mjs";
import { fixtures2026 } from "./archive2026.mjs";
/**
 * Single source of truth for the SEO copy of every indexable route.
 *
 * Plain ESM on purpose: it is imported both by the React app (for the <Seo>
 * component) and by scripts/prerender.mjs, which runs in Node after `vite build`
 * and bakes this content into static HTML. Crawlers and social scrapers do not
 * execute React, so without pre-rendering they only ever saw an empty
 * `<div id="root">`.
 */

export const SITE_URL = "https://www.liga1calc.pe";
export const SITE_NAME = "Liga 1 Calc";
export const SEASON = 2026;
// The file is JPEG data; the legacy .png name is kept on disk so links already
// shared on social media keep resolving.
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Teams that get their own indexable page. Keep in sync with src/data/teams.ts. */
export const teams = [
  { slug: "universitario", name: "Universitario", city: "Lima", stadium: "Estadio Monumental" },
  { slug: "alianza-lima", name: "Alianza Lima", city: "Lima", stadium: "Alejandro Villanueva" },
  { slug: "sporting-cristal", name: "Sporting Cristal", city: "Lima", stadium: "Alberto Gallardo" },
  { slug: "melgar", name: "FBC Melgar", city: "Arequipa", stadium: "Monumental de la UNSA" },
  { slug: "cusco-fc", name: "Cusco FC", city: "Cusco", stadium: "Inca Garcilaso de la Vega" },
  { slug: "cienciano", name: "Cienciano", city: "Cusco", stadium: "Inca Garcilaso de la Vega" },
  { slug: "deportivo-garcilaso", name: "Deportivo Garcilaso", city: "Cusco", stadium: "Inca Garcilaso de la Vega" },
  { slug: "adt", name: "ADT", city: "Tarma", stadium: "Unión Tarma" },
  { slug: "sport-huancayo", name: "Sport Huancayo", city: "Huancayo", stadium: "IPD de Huancayo" },
  { slug: "utc", name: "UTC", city: "Cajamarca", stadium: "Héroes de San Ramón" },
  { slug: "comerciantes-unidos", name: "Comerciantes Unidos", city: "Cutervo", stadium: "Juan Maldonado Gamarra" },
  { slug: "fc-cajamarca", name: "FC Cajamarca", city: "Cajamarca", stadium: "Héroes de San Ramón" },
  { slug: "los-chankas", name: "Los Chankas", city: "Andahuaylas", stadium: "Los Chankas" },
  { slug: "atletico-grau", name: "Atlético Grau", city: "Piura", stadium: "Campeones del 36" },
  { slug: "alianza-atletico", name: "Alianza Atlético", city: "Sullana", stadium: "Campeones del 36" },
  { slug: "sport-boys", name: "Sport Boys", city: "Callao", stadium: "Miguel Grau" },
  { slug: "juan-pablo-ii", name: "Juan Pablo II College", city: "Chongoyape", stadium: "Municipal de Chongoyape" },
  { slug: "deportivo-moquegua", name: "Deportivo Moquegua", city: "Moquegua", stadium: "25 de Noviembre" },
];

export const homeFaq = [
  { question: "¿Quién ganó la Liga 1 2026?", answer: "Alianza Lima venció a Universitario 6–5 en penales tras el 1–1 global." },
  { question: "¿Por qué Sport Huancayo clasificó a la Libertadores?", answer: "Ganó el Clausura, disputó la semifinal y obtuvo un cupo pese a terminar sexto en la acumulada." },
];

const archive = {
  path: "/historico/2026",
  title: "Histórico Liga 1 2026 | Tablas finales, resultados y playoffs",
  description: "Consulta los 306 resultados de Apertura y Clausura, las sanciones, los playoffs y los clasificados a las copas de 2027.",
  heading: "Liga 1 2026 • Alianza Lima campeón nacional",
  intro: "Alianza Lima ganó el Apertura y Sport Huancayo ganó el Clausura. Revisa la acumulada final y los resultados de las 34 fechas.",
  sections: [{ heading: "Playoffs", paragraphs: ["Universitario venció a Sport Huancayo 3–1 en el global. Alianza Lima ganó la final ante Universitario por 6–5 en penales."] }],
  faq: homeFaq,
  showZones: true,
  priority: "0.9", changefreq: "yearly",
};
export const zones = [
  { label: "Copa Libertadores", detail: "Alianza Lima, Universitario, Sport Huancayo y Melgar" },
  { label: "Copa Sudamericana", detail: "Sporting Cristal, Deportivo Garcilaso, Cusco FC y Cienciano" },
  { label: "Descenso", detail: "FC Cajamarca y UTC" },
];
export const primaryLinks = [
  { path: "/", label: "Mercado de pases 2027" },
  { path: "/2027/radar", label: "El mercado en X" },
  { path: "/2027/radar/fuentes", label: "Fuentes por club" },
  { path: "/2027/radar/ranking", label: "Aciertos de periodistas" },
  { path: archive.path, label: "Histórico 2026" },
  { path: "/goleadores", label: "Tabla de goleadores" },
  { path: "/pizarra", label: "Pizarra táctica" },
  { path: "/blog", label: "Blog y predicciones" },
];

const marketSections = clubs.map(club => ({
  heading: club.name, link: marketPath(club),
  paragraphs: [
    Object.entries(categories).map(([key, label]) => label + " · " + club[key].length).join(" / "),
    club.altas.slice(0, 2).map(m => m.player).join(" · "),
  ].filter(Boolean),
}));

// Change only when the page content changes materially, never on a routine build.
const marketRevision = "2026-12-29";
const market = {
  lastmod: marketRevision,
  path: "/2027",
  title: "Fichajes Liga 1 Perú 2027 | Altas, bajas y voceados",
  description: "Revisa los fichajes, salidas y posibles refuerzos del fútbol peruano. Consulta anuncios y versiones de prensa por club.",
  heading: "Mercado de pases · Liga 1 2027",
  intro: "Corte al " + cutoff + ". Los voceados son versiones de prensa pendientes de confirmación.",
  sections: marketSections,
  priority: "0.9", changefreq: "daily",
};
const marketLink = club => ({ path: marketPath(club), label: "Fichajes de " + club.name + " 2027" });

function clubRoute(club, index) {
  const groups = Object.entries(categories).map(([key, label]) => ({
    key, label,
    entries: club[key].map(m => ({
      player: m.player, detail: describe(key, m), status: statusOf(key, m), source: m.source, officialPost: m.officialPost,
    })),
  }));
  const paragraphs = groups.flatMap(({ label, entries }) => entries.map(m =>
    [label, m.player, m.detail, m.status, m.source.label].join(" · ")));
  const announced = club.altas.filter(m => m.announced);
  const players = (announced.length ? announced : club.altas).slice(0, 2).map(m => m.player);
  const highlight = players.length
    ? (announced.length ? "Altas anunciadas" : "Altas reportadas por la prensa") + " · " + players.join(" y ")
    : "Aún sin altas registradas";
  const related = [-1, 1].map(offset => marketLink(clubs[(index + offset + clubs.length) % clubs.length]));
  if (teams.some(t => t.slug === club.slug)) {
    related.push({ path: archive.path + "/equipos/" + club.slug, label: "Resultados de " + club.name + " en 2026" });
  }
  const heading = marketLink(club).label;
  return {
    ...market, path: marketPath(club), heading, highlight, groups, related,
    title: heading + " | Altas, bajas y voceados",
    description: "Mercado de pases de " + club.name + " 2027. " + highlight + ". Revisa las salidas, los rumores y la fuente de cada movimiento.",
    intro: highlight + ". Corte al " + cutoff + ". Los voceados están pendientes de confirmación.",
    sections: [{ heading: club.name, paragraphs }], priority: "0.8",
  };
}

const quantity = (n, noun) => n+" "+noun+(n===1?"":"s");
function reporterSection(row) {
  const coverage = row.coverage.map(({id,count}) =>
    clubs.find(c=>c.id===id)?.name+" ("+count+")").join(", ");
  return {heading:row.author, paragraphs:[
    [quantity(row.hits,"acierto"),quantity(row.misses,"fallo"),quantity(row.pending,"pendiente")].join(" · "),
    row.medianHours == null ? "Sin aciertos cerrados" : "Anticipación mediana de "+quantity(row.medianHours,"hora"),
    "Destinos cubiertos · "+coverage,
  ]};
}

export const staticRoutes = [
  { ...market, path: "/", priority: "1.0" },
  market,
  {
    path:"/2027/radar",lastmod:"2026-12-29",title:"Radar de fichajes Liga 1 Perú 2027 | Reportes en X",
    heading:"El mercado en X", intro:"Comunicados de clubes y reportes de periodistas sobre el mercado de pases de la Liga 1 2027.",
    description:"Consulta las publicaciones sobre fichajes del fútbol peruano. Filtra por equipo o periodista y revisa la fuente original de cada movimiento.",
    sections:posts.map(p=>({heading:p.player,paragraphs:[p.author+" · "+p.context]})),priority:"0.9",changefreq:"daily",
  },
  {
    path:"/2027/radar/fuentes",lastmod:"2026-12-29",title:"Periodistas y cuentas de la Liga 1 por equipo | Liga 1 Calc",
    heading:"Fuentes por equipo",intro:"Cuentas oficiales de los clubes en X y periodistas que cubren el mercado de pases de la Liga 1.",
    description:"Encuentra periodistas y cuentas oficiales para seguir los fichajes del fútbol peruano en X.",
    sections:[{heading:"Fuentes internacionales en evaluación",paragraphs:regional.map(s=>s.name+" · @"+s.handle)},...clubs.filter(c=>radar[c.id]).map(c=>({heading:c.name,link:marketPath(c),paragraphs:radar[c.id].map(a=>a.name+" · @"+a.handle+" · "+a.reason)}))],
    priority:"0.7",changefreq:"weekly",
  },
  {
    path:"/2027/radar/ranking",lastmod:"2026-12-29",title:"Aciertos de periodistas en fichajes de Liga 1 Perú 2027",
    heading:"Ranking de dateros",intro:"La tasa de aciertos aparece desde "+minimumResolved+" pronósticos resueltos por periodista. Una negociación abierta no cuenta como fallo.",
    description:"Compara pronósticos de fichajes con los anuncios de los clubes. Revisa aciertos, fallos y casos pendientes por periodista.",
    sections:ranking(cases).map(reporterSection),
    priority:"0.8",changefreq:"daily",
  },
  ...clubs.map(clubRoute),
  archive,
  {
    path: "/goleadores",
    title: "Goleadores Liga 1 2026 | Tabla de máximos artilleros",
    description:
      "Tabla actualizada de goleadores de la Liga 1 2026: quién lidera la tabla de artilleros del fútbol peruano, con goles, equipo y partidos jugados.",
    heading: "Goleadores de la Liga 1 2026",
    intro:
      "La tabla de máximos artilleros de la Liga 1 2026, actualizada con cada fecha del Torneo Apertura y del Clausura. Revisa quién pelea el título de goleador del fútbol peruano y desde qué equipo lo hace.",
    sections: [
      {
        heading: "Quién va ganando la carrera por el goleador",
        paragraphs: [
          "La tabla ordena a los delanteros por goles anotados en la temporada e incluye su club y los partidos disputados, para que puedas comparar el promedio de gol de cada uno.",
          "Los datos se actualizan junto con los resultados de cada fecha, así que después de cada jornada verás el ranking al día.",
        ],
      },
    ],
    priority: "0.8",
    changefreq: "weekly",
  },
  {
    path: "/pizarra",
    title: "Pizarra Táctica de Fútbol | Arma tu 11 de la Liga 1",
    description:
      "Arma tu once de la Liga 1, prueba los refuerzos anunciados de 2027, cambia de formación, dibuja jugadas y comparte tu pizarra como imagen.",
    heading: "Pizarra táctica: arma tu once ideal",
    intro:
      "Elige una formación, arrastra a los jugadores sobre la cancha y dibuja las jugadas que quieras explicar. Una pizarra táctica gratis, pensada para el hincha, el entrenador de barrio y el que discute alineaciones en el grupo de WhatsApp.",
    sections: [
      {
        heading: "Cómo usar la pizarra",
        paragraphs: [
          "Selecciona el equipo y la formación que quieras (4-4-2, 4-3-3, 3-5-2 y más), mueve a cada jugador a la posición que prefieras y usa las herramientas de dibujo para marcar movimientos, presiones o pelota parada.",
          "Toca una camiseta para editar el nombre y el dorsal. Puedes probar altas anunciadas de 2027 o partir de un once de 2026. Tu pizarra se guarda en este navegador.",
        ],
      },
    ],
    priority: "0.7",
    changefreq: "monthly",
  },
  {
    path: "/blog",
    title: "Blog Liga 1 2026 | Predicciones y análisis del fútbol peruano",
    description:
      "Análisis fecha por fecha, predicciones y notas sobre la Liga 1 2026: quién pelea el título, la clasificación a copas y el descenso del fútbol peruano.",
    heading: "Blog: predicciones y análisis de la Liga 1 2026",
    intro:
      "Análisis partido por partido de cada fecha del Torneo Apertura y del Clausura, con las predicciones que después puedes cargar tú mismo en la calculadora.",
    sections: [],
    priority: "0.9",
    changefreq: "daily",
  },
];

const teamRoute = team => ({
  path: `/equipos/${team.slug}`,
  related: clubs.filter(c => c.slug === team.slug).map(marketLink),
  title: `${team.name} 2026 | Acumulada y resultados de Liga 1`,
  description: `Resultados de ${team.name} en el Apertura y Clausura 2026, puntos y posición final en la acumulada.`,
  heading: `${team.name} en la Liga 1 2026`,
  intro: `Resultados de ${team.name} por jornada de la fase regular.`,
  sections: [], priority: "0.7", changefreq: "yearly",
});
export const teamRoutes = teams.map(teamRoute);

/** Short team id (as used in fixture.json) -> display name and slug. */
export const teamsById = {
  uni: { name: "Universitario", slug: "universitario" },
  ali: { name: "Alianza Lima", slug: "alianza-lima" },
  cri: { name: "Sporting Cristal", slug: "sporting-cristal" },
  mel: { name: "FBC Melgar", slug: "melgar" },
  cus: { name: "Cusco FC", slug: "cusco-fc" },
  cie: { name: "Cienciano", slug: "cienciano" },
  gar: { name: "Deportivo Garcilaso", slug: "deportivo-garcilaso" },
  adt: { name: "ADT", slug: "adt" },
  shu: { name: "Sport Huancayo", slug: "sport-huancayo" },
  utc: { name: "UTC", slug: "utc" },
  com: { name: "Comerciantes Unidos", slug: "comerciantes-unidos" },
  fcc: { name: "FC Cajamarca", slug: "fc-cajamarca" },
  cha: { name: "Los Chankas", slug: "los-chankas" },
  gra: { name: "Atlético Grau", slug: "atletico-grau" },
  aas: { name: "Alianza Atlético", slug: "alianza-atletico" },
  sba: { name: "Sport Boys", slug: "sport-boys" },
  jpi: { name: "Juan Pablo II College", slug: "juan-pablo-ii" },
  moq: { name: "Deportivo Moquegua", slug: "deportivo-moquegua" },
};

export const TOTAL_ROUNDS = 17;

export const tournaments = {
  apertura: { code: "A", label: "Torneo Apertura", short: "Apertura" },
  clausura: { code: "C", label: "Torneo Clausura", short: "Clausura" },
};

const teamName = (id) => (teamsById[id] ? teamsById[id].name : id);
export function buildRoundRoute(tournamentSlug, round, pairings = []) {
  const tournament = tournaments[tournamentSlug];
  const label = `Fecha ${round} del ${tournament.label} 2026`;
  return {
    path: `/${tournamentSlug}/fecha-${round}`, tournamentSlug, round,
    title: `${label} | Resultados de la Liga 1`,
    description: `Revisa los partidos y marcadores definitivos de la ${label} de la Liga 1 peruana.`,
    heading: label, intro: "Resultados finales de la Liga 1 peruana.",
    sections: [{ heading: "Marcadores", paragraphs: pairings.map(m =>
      `${teamName(m.homeId)} ${m.homeScore}–${m.awayScore} ${teamName(m.awayId)}`) }],
    priority: "0.8", changefreq: "yearly",
  };
}

export const buildRoundRoutes = () => Object.keys(tournaments).flatMap(slug =>
  Array.from({ length: TOTAL_ROUNDS }, (_, i) => buildRoundRoute(slug, i + 1,
    fixtures2026.filter(f => f.phase === slug && f.round === i + 1))));

export const archiveRoutes = [...teamRoutes, ...buildRoundRoutes()].map(route =>
  ({ ...route, path: archive.path + route.path }));
export const allRoutes = [...staticRoutes, ...teamRoutes, ...buildRoundRoutes(), ...archiveRoutes];
export const findRoute = path => {
  const index=clubs.findIndex(c=>marketPath(c)===path);
  return index<0 ? allRoutes.find(route=>route.path===path) : clubRoute(clubs[index], index);
};
