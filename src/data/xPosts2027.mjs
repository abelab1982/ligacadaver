// Hand-picked public links cited by the articles below. Store no post body.
// A report is linked only to the relevant club, player and market section.
// It does not set the status of the move or change the number of transfers.
const articles = {
  vidales: "https://www.eldiez.com.pe/liga-1/jhonny-vidales-no-seguira-en-fbc-melgar-y-sera-flamante-fichaje-de-universitario-de-deportes-liga-1-noticia/",
  llegada: "https://cdn.rpp.pe/futbol/descentralizado/universitario-de-deportes-anuncio-la-contratacion-de-jhonny-vidales-liga-1-fichajes-noticia-1724619?itlk=ikmasleido",
  carrillo: "https://www.eldiez.com.pe/alianza-lima/alianza-lima-andre-carrillo-regresara-al-cuadro-blanquiazul-para-luchar-por-el-bicampeonato-todo-acordado-liga-1-noticia/",
  gallese: "https://www.eldiez.com.pe/alianza-lima/alianza-lima-llego-a-un-acuerdo-con-pedro-gallese-que-falta-para-oficializar-su-fichaje-liga-1-noticia/",
  urena: "https://www.eldiez.com.pe/universitario/universitario-de-deportes-habria-tomado-una-postura-sobre-rodrigo-urena-se-decidira-en-dias-noticia/",
  santos: "https://bolavip.com/pe/liga-1/los-2-campeones-con-alianza-lima-que-irian-a-la-san-martin-para-la-temporada-2027",
};
const accounts = {
  kevin23pacheco: "Kevin Pacheco",
  CHELONETA10: "Marcello Merizalde",
  gersoncuba2603: "Gerson Cuba",
  Gonza1583: "Manuel Gonzalo",
  olsendeportes: "Mariano Olsen",
  MelgarOficial: "FBC Melgar",
  Universitario: "Universitario",
};

function post(id, handle, limaTime, player, context, clubs, article, official = false) {
  return {
    id, handle, author: accounts[handle], date: limaTime + ":00-05:00", player,
    context, clubs, article: articles[article], official,
    url: "https://x.com/" + handle + "/status/" + id,
  };
}
const vidales = { uni: "altas", mel: "bajas" };
const sanMartin = { ali: "voceados", usm: "voceados" };

export const posts = [
  post("2137349080842211502", "Universitario", "2026-12-27T19:45", "Jhonny Vidales",
    "Universitario presenta a Vidales como refuerzo para 2027.", vidales, "llegada", true),
  post("2136837118005498087", "CHELONETA10", "2026-12-26T09:50", "Josué Estrada",
    "Merizalde reporta una cesión de Alianza Lima a San Martín.", sanMartin, "santos"),
  post("2136675714229326075", "Gonza1583", "2026-12-25T23:09", "Jean Pierre Archimbaud",
    "El volante evalúa una propuesta de San Martín, según Gonzalo.", sanMartin, "santos"),
  post("2136502395018375516", "olsendeportes", "2026-12-25T11:40", "Rodrigo Ureña",
    "Olsen informa sobre el interés de la U y el contrato vigente con Millonarios.", { uni: "voceados" }, "urena"),
  post("2135519773458866217", "kevin23pacheco", "2026-12-22T18:36", "André Carrillo",
    "Pacheco reporta un acuerdo verbal con Alianza Lima.", { ali: "voceados" }, "carrillo"),
  post("2135517601316888951", "CHELONETA10", "2026-12-22T18:27", "Pedro Gallese",
    "Merizalde señala que quedaba por resolver el pago de la cláusula.", { ali: "voceados" }, "gallese"),
  post("2129247605733654586", "gersoncuba2603", "2026-12-05T11:12", "Jhonny Vidales",
    "Cuba adelanta que Vidales jugará en Universitario.", vidales, "vidales"),
  post("2129240898248523944", "MelgarOficial", "2026-12-05T10:46", "Jhonny Vidales",
    "Melgar se despide de Vidales. El club no menciona su próximo destino.", vidales, "vidales", true),
];

export function forMove(clubId, category, player) {
  return posts.filter(p => p.clubs[clubId] === category && p.player === player);
}
export function selectPosts(clubId = "", account = "") {
  return posts.filter(p => (!clubId || Object.hasOwn(p.clubs, clubId)) &&
    (!account || p.handle === account)).sort((a,b) => b.date.localeCompare(a.date));
}
