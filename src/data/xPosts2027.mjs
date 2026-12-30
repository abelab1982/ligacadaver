// Hand-picked public links cited by the articles below. Store no post body.
// A report is linked only to the relevant club, player and market section.
// Only an editorially reviewed post from the matching club can confirm its own movement.
import { official as channels, ownerOf } from "../../supabase/functions/x-radar/channels.mjs";
const articles = {
  archMel:"https://andina.pe/agencia/noticia-el-fbc-melgar-hizo-oficial-fichaje-del-mediocampista-jean-pierre-archimbaud-1105434.aspx",
  estradaExit:"https://rpp.pe/futbol/descentralizado/alianza-lima-anuncio-la-salida-de-josue-estrada-fichajes-liga-1-noticia-1724902",
  virhuez:"https://www.winsports.co/futbol-colombiano/noticias/pedro-gallese-estaria-cerca-de-definir-su-futuro-con-deportivo-cali-488286",
  capera:"https://elcomercio.pe/deporte-total/futbol-peruano/universitario-jairo-concha-podria-dejar-la-u-fecha-limite-de-su-decision-y-la-opcion-de-deportivo-cali-noticia/?outputType=amp",
  hurtado:"https://www.futbolperuano.com/liga-1/noticias/deportivo-cali-pone-precio-a-pedro-gallese-y-alianza-lima-ya-conoce-cuanto-debera-pagar-por-su-fichaje-617788",
  franco:"https://libero.pe/futbol-peruano/alianza-lima/2026/12/01/fichajes-alianza-lima-quiere-dar-batacazo-tres-figuras-de-seleccion-peruana-pablo-guede-quiere-88005",
  nunez:"https://libero.pe/futbol-peruano/liga-1/2026/12/06/fichajes-fue-pretendido-alianza-lima-ahora-sorprende-en-mercado-ser-jugador-de-cienciano-cerro-278052",
  pipe: "https://www.futbolperuano.com/liga-1/noticias/universitario-busca-convencer-a-millonarios-para-la-vuelta-de-rodrigo-urena-616926",
  reyna: "https://www.eldiez.com.pe/liga-1/bryan-reyna-no-se-quedaria-en-universitario-y-revelaron-que-ya-negocia-con-cienciano-campeon-de-copa-sudamericana-noticia/",
  solis: "https://www.americatv.com.pe/deportes/amp/futbol-peruano/sport-boys-ficharia-exaquero-universitario-buscar-titulo-su-centenario-carlos-solis-adt-liga-1-n457246",
  fabiani: "https://andina.pe/agencia/noticia-alianza-lima-tan-cerca-estan-andre-carrillo-y-pedro-gallese-para-pegar-vuelta-1102102.aspx",
  cali: "https://bolavip.com/pe/peruanos-en-el-exterior/desde-deportivo-cali-rompen-el-silencio-y-revelan-el-futuro-de-pedro-gallese",
  adt: "https://libero.pe/futbol-peruano/sporting-cristal/2026/12/13/fichajes-futbolista-dejara-filas-de-sporting-cristal-firmara-contrato-rival-liga-1-2027-308230",
  cusco: "https://www.futbolperuano.com/liga-1/noticias/cusco-fc-suma-a-delantero-de-sporting-cristal-a-su-plantel-del-2027-617093",
  archExit: "https://rpp.pe/futbol/descentralizado/alianza-lima-anuncio-la-salida-de-jean-pierre-archimbaud-noticia-1724757",
  archi: "https://bolavip.com/pe/liga-1/jean-pierre-archimbaud-se-va-de-alianza-lima-y-despierta-el-interes-de-este-equipo-grande-de-la-liga-1",
  valenzuelaClub: "https://dev.ovacion.pe/noticias/fbc-melgar/video-fbc-melgar-anuncio-fichaje-oswaldo-valenzuela-temporada-2027",
  alecClub: "https://www.eldiez.com.pe/sporting-cristal-2/sporting-cristal-confirmo-el-fichaje-de-alec-deneumostier-quien-es-y-en-que-posicion-juega-liga-1-fbc-melgar-noticia/",
  prattoReports: "https://bolavip.com/pe/liga-1/jugo-en-boca-juniors-y-river-plate-ahora-sera-el-9-en-el-centenario-de-sport-boys",
  cartagena: "https://clubalianzalima.com.pe/noticias/wilder-cartagena-regresa-a-alianza-lima/",
  munoz: "https://www.futbolperuano.com/liga-1/noticias/sport-boys-suma-un-nuevo-refuerzo-de-nacionalidad-argentina-para-el-2027-618208",
  aranda: "https://www.futbolperuano.com/liga-1/noticias/sport-boys-esta-cerca-de-concretar-su-primer-refuerzo-para-su-centenario-en-el-2027-612600",
  deneumostier: "https://bolavip.com/pe/sporting-cristal/alec-deneumostier-jugara-en-sporting-cristal-y-los-hinchas-reaccionaron-puede-salir-bien",
  arias: "https://www.exitosanoticias.pe/deportes/sporting-cristal-sigue-rearmando-2027-anuncia-llegada-uruguayo-santiago-arias-n189876/amp",
  valenzuela: "https://www.eldiez.com.pe/liga-1/miguel-rondelli-lo-pidio-fbc-melgar-rompe-el-mercado-fichando-a-oswaldo-valenzuela-ex-alianza-lima-para-el-2027-noticia/",
  caceda: "https://elcomercio.pe/deporte-total/futbol-peruano/carlos-caceda-fue-anunciado-como-nuevo-arquero-de-cienciano-para-la-temporada-2027-ultimas-noticia/",
  zanelatto: "https://rpp.pe/futbol/descentralizado/cienciano-anuncio-el-fichaje-de-franco-zanelatto-para-la-temporada-2027-noticia-1722476?itlk=ikmasleido",
  magallanes: "https://rpp.pe/futbol/descentralizado/piero-magallanes-fue-presentado-como-nuevo-jugador-de-fbc-melgar-fichajes-noticia-1721430",
  pratto: "https://www.eldiez.com.pe/liga-1/lucas-pratto-fue-presentando-en-sport-boys-y-dejo-un-firme-mensaje-ya-llego-noticia/",
  uribe: "https://rpp.pe/futbol/descentralizado/sporting-cristal-alec-deneumostier-y-francisco-arancibia-seran-nuevos-fichajes-2027-aseguro-julio-cesar-uribe-noticia-1723274",
  fedorco: "https://larepublica.pe/deportes/2026/12/26/pablo-guede-busca-el-fichaje-de-un-viejo-conocido-alianza-lima-negocia-la-incorporacion-de-juan-manuel-fedorco-793364",
  olivares: "https://bolavip.com/pe/universitario/universitario-cerro-un-fichaje-antes-de-navidad-pero-jugara-en-otro-club-de-liga-1-en-2027",
  canchita: "https://bolavip.com/pe/sporting-cristal/el-unico-detalle-que-falta-para-la-renovacion-de-christofer-gonzales-en-sporting-cristal",
  chaka: "https://ovacion.pe/noticias/cienciano/se-paso-pal-cusco-chaka-arias-tendria-todo-acordado-jugar-cienciano-2027",
  manzaneda: "https://www.eldiez.com.pe/liga-1/cienciano-fichara-a-exjugador-de-alianza-lima-jose-manzaneda-para-el-torneo-clausura-negociaciones-avanzadas-noticia/",
  cueva: "https://andina.pe/agencia/noticia-rumbo-al-cusco-christian-cueva-tendria-acuerdo-verbal-cienciano-994343.aspx",
  hinojoza: "https://www.futbolperuano.com/liga-1/noticias/liga-1-cienciano-se-refuerza-con-un-volante-colombiano-617839",
  vidales: "https://www.eldiez.com.pe/liga-1/jhonny-vidales-no-seguira-en-fbc-melgar-y-sera-flamante-fichaje-de-universitario-de-deportes-liga-1-noticia/",
  llegada: "https://cdn.rpp.pe/futbol/descentralizado/universitario-de-deportes-anuncio-la-contratacion-de-jhonny-vidales-liga-1-fichajes-noticia-1724619?itlk=ikmasleido",
  carrillo: "https://www.eldiez.com.pe/alianza-lima/alianza-lima-andre-carrillo-regresara-al-cuadro-blanquiazul-para-luchar-por-el-bicampeonato-todo-acordado-liga-1-noticia/",
  gallese: "https://www.eldiez.com.pe/alianza-lima/alianza-lima-llego-a-un-acuerdo-con-pedro-gallese-que-falta-para-oficializar-su-fichaje-liga-1-noticia/",
  urena: "https://www.eldiez.com.pe/universitario/universitario-de-deportes-habria-tomado-una-postura-sobre-rodrigo-urena-se-decidira-en-dias-noticia/",
  santos: "https://bolavip.com/pe/liga-1/los-2-campeones-con-alianza-lima-que-irian-a-la-san-martin-para-la-temporada-2027",
};
const accounts = {
  Aaron_virhuez:"Aarón Virhuez", JulianCaperaB:"Julián Capera",
  ferchohurtado22:"Fernando Hurtado", FrancoLostaunau:"Franco Lostaunau",
  CristhianFanrr2: "Cristhian Fanárraga",
  PSierraR: "Pipe Sierra",
  luissfabiani: "Luis Fabiani",
  gianfzelaya: "Gian Franco Zelaya",
  urieliugt: "Uriel Iugt",
  lucas_rossafa: "Lucas Rossafa",
  CLMerlo: "César Luis Merlo",
  RodrigoRoblesB3: "Rodrigo Robles Brito",
  Gustavo_p4: "Gustavo Peralta",
  theatharis: "José Varela",
  MacedoJeronimo: "Ernesto Macedo",
  DiegoSotomayor7: "Diego Sotomayor",
  HEstremadoyro: "Rudy Estremadoyro",
  calobeto11: "Carlos Alpaca",
  Denilson_Jarde: "Denilson Barrenechea",
  JeanMartinD: "Jean Martín Dueñas",
  RPPDeportes: "RPP Deportes",
  Gusadro: "Gustavo Adrianzén",
  Ciencianista: "Ciencianista",
  AndresCaba04: "Andrés Caballero",
  PortalRosado: "Portal Rosado",
  ClubALoficial: "Alianza Lima",
  ClubSCristal: "Sporting Cristal",
  Club_Cienciano: "Cienciano",
  sportboys: "Sport Boys",
  kevin23pacheco: "Kevin Pacheco",
  CHELONETA10: "Marcello Merizalde",
  gersoncuba2603: "Gerson Cuba",
  Gonza1583: "Manuel Gonzalo",
  olsendeportes: "Mariano Olsen",
  MelgarOficial: "FBC Melgar",
  Universitario: "Universitario",
  CD_Garcilaso:"Deportivo Garcilaso", CuscoFC_2009:"Cusco FC", ADTarma1929:"ADT",
  Grau_Oficial:"Atlético Grau", alianzasullana_:"Alianza Atlético", Club_USMP:"Universidad San Martín",
  camannucci:"Carlos A. Mannucci", clubshuancayo:"Sport Huancayo", cu_cutervo:"Comerciantes Unidos",
};

function post(id, handle, limaTime, player, context, clubs, article, official = false) {
  return {
    id, handle, author: accounts[handle], date: limaTime + ":00-05:00", player,
    context, clubs, article: articles[article],
    official: official && Boolean(ownerOf(handle)) && ["altas","bajas"].includes(clubs[ownerOf(handle)]),
    url: "https://x.com/" + handle + "/status/" + id,
  };
}
const vidales = { uni: "altas", mel: "bajas" };
const sanMartin = { ali: "bajas", usm: "voceados" };

export const posts = [
  post("2138033387189195118","ClubALoficial","2026-12-29T17:04","Josué Estrada",
    "Alianza Lima se despidió del lateral. Su próximo club sigue por confirmar.",{ali:"bajas"},"estradaExit",true),
  post("2137921202526081465","MelgarOficial","2026-12-29T09:38","Jean Pierre Archimbaud",
    "Melgar anunció el regreso del volante a Arequipa.",{mel:"altas"},"archMel",true),
  post("2137713451585638404", "ClubALoficial", "2026-12-28T19:52", "Jean Pierre Archimbaud",
    "Alianza Lima se despidió del volante. El club no anunció su próximo equipo.", {ali:"bajas"}, "archExit", true),
  post("2133186076588073211", "PSierraR", "2026-12-16T08:02", "Rodrigo Ureña",
    "Sierra informa que la U expresó a Millonarios su interés por negociar el pase.", {uni:"voceados"}, "pipe"),
  post("2130154302932930575", "CristhianFanrr2", "2026-12-07T23:15", "Bryan Reyna",
    "Fanárraga reporta conversaciones con Cienciano al finalizar el préstamo en Universitario.", {uni:"voceados"}, "reyna"),
  post("2127224985349746873", "luissfabiani", "2026-11-29T21:15", "André Carrillo",
    "Fabiani describe negociaciones avanzadas por el regreso del extremo a Alianza.", {ali:"voceados"}, "fabiani"),
  post("2132840960937570376", "CHELONETA10", "2026-12-15T09:11", "Jean Pierre Archimbaud",
    "Merizalde señala el interés de Melgar por recuperar al mediocampista.", {mel:"altas",ali:"bajas"}, "archi"),
  post("2124878871258427816", "MacedoJeronimo", "2026-11-23T09:52", "Carlos Solís",
    "Macedo reporta conversaciones avanzadas entre el arquero de ADT y Sport Boys.", {sba:"voceados",adt:"voceados"}, "solis"),
  post("2133717585548263791", "ClubSCristal", "2026-12-17T19:14", "Alec Deneumostier",
    "Cristal da la bienvenida al defensor para la temporada 2027.", { cri: "altas", mel: "bajas" }, "alecClub", true),
  post("2127840296256115187", "MelgarOficial", "2026-12-01T14:00", "Oswaldo Valenzuela",
    "Melgar confirma la incorporación del volante procedente de Cusco FC.", { mel: "altas", cus: "bajas" }, "valenzuelaClub", true),
  post("2131105472149385545", "CLMerlo", "2026-12-10T14:15", "Lucas Pratto",
    "Merlo anticipa que el delantero jugará en Sport Boys al salir de Coquimbo Unido.", { sba: "altas" }, "prattoReports"),
  post("2131111224284770348", "RodrigoRoblesB3", "2026-12-10T14:38", "Lucas Pratto",
    "Robles describe la negociación como avanzada y deja abierta la decisión final.", { sba: "altas" }, "prattoReports"),
  post("2135916716005916850", "ClubALoficial", "2026-12-23T20:53", "Wilder Cartagena",
    "Alianza Lima anuncia el regreso del mediocampista a Matute.", { ali: "altas" }, "cartagena", true),
  post("2136540818500411647", "MacedoJeronimo", "2026-12-25T14:13", "Ariel Muñoz",
    "Macedo reporta que el volante llega desde Alianza Atlético para el centenario de Boys.", { sba: "altas", aas: "bajas" }, "munoz"),
  post("2121338346743926813", "DiegoSotomayor7", "2026-11-13T15:24", "Sebastián Aranda",
    "Sotomayor anticipa un posible regreso al Callao tras el préstamo en Letonia.", { sba: "voceados" }, "aranda"),
  post("2129064483276337582", "Denilson_Jarde", "2026-12-04T23:05", "Alec Deneumostier",
    "Barrenechea adelanta el pase del defensor a Sporting Cristal.", { cri: "altas", mel: "bajas" }, "deneumostier"),
  post("2130103852217319782", "ClubSCristal", "2026-12-07T19:55", "Santiago Arias",
    "Sporting Cristal anuncia la incorporación del uruguayo hasta diciembre de 2027.", { cri: "altas", cie: "bajas" }, "arias", true),
  post("2125028294961795470", "MacedoJeronimo", "2026-11-23T19:46", "Oswaldo Valenzuela",
    "Macedo adelanta la llegada del volante de Cusco FC a Melgar por dos temporadas.", { mel: "altas", cus: "bajas" }, "valenzuela"),
  post("2128591526548627798", "Club_Cienciano", "2026-12-03T15:45", "Carlos Cáceda",
    "Cienciano anuncia a su nuevo arquero para 2027.", { cie: "altas", mel: "bajas" }, "caceda", true),
  post("2131787024491590055", "Club_Cienciano", "2026-12-12T11:23", "Franco Zanelatto",
    "Cienciano presenta al extremo como refuerzo para la próxima temporada.", { cie: "altas", mel: "bajas" }, "zanelatto", true),
  post("2129253270954623015", "MelgarOficial", "2026-12-05T11:35", "Piero Magallanes",
    "Melgar presenta al extremo que jugó en Sport Huancayo.", { mel: "altas", shu: "bajas" }, "magallanes", true),
  post("2136619752743150017", "sportboys", "2026-12-25T19:27", "Lucas Pratto",
    "Sport Boys confirma al delantero para el año de su centenario.", { sba: "altas" }, "pratto", true),
  post("2133667953153577186", "RPPDeportes", "2026-12-17T15:57", "Alec Deneumostier",
    "RPP recoge las declaraciones de Julio César Uribe sobre el acuerdo de Cristal con el defensor.", { cri: "altas", mel: "bajas" }, "uribe"),
  post("2137349080842211502", "Universitario", "2026-12-27T19:45", "Jhonny Vidales",
    "Universitario presenta a Vidales como refuerzo para 2027.", vidales, "llegada", true),
  post("2136837118005498087", "CHELONETA10", "2026-12-26T09:50", "Josué Estrada",
    "Merizalde reporta una cesión de Alianza Lima a San Martín.", sanMartin, "santos"),
  post("2136675714229326075", "Gonza1583", "2026-12-25T23:09", "Jean Pierre Archimbaud",
    "El volante evalúa una propuesta de San Martín, según Gonzalo.", {ali:"bajas"}, "santos"),
  post("2136502395018375516", "olsendeportes", "2026-12-25T11:40", "Rodrigo Ureña",
    "Olsen informa sobre el interés de la U y el contrato vigente con Millonarios.", { uni: "voceados" }, "urena"),
  post("2135519773458866217", "kevin23pacheco", "2026-12-22T18:36", "André Carrillo",
    "Pacheco reporta un acuerdo verbal con Alianza Lima.", { ali: "voceados" }, "carrillo"),
  post("2135452380434927695","ferchohurtado22","2026-12-22T14:08","Pedro Gallese",
    "Hurtado consultó al vicepresidente de Deportivo Cali por la continuidad del arquero. El club exigía el pago de la cláusula para liberarlo.",{ali:"voceados"},"hurtado"),
  post("2135517601316888951", "CHELONETA10", "2026-12-22T18:27", "Pedro Gallese",
    "Merizalde señala que quedaba por resolver el pago de la cláusula.", { ali: "voceados" }, "gallese"),
  post("2129247605733654586", "gersoncuba2603", "2026-12-05T11:12", "Jhonny Vidales",
    "Cuba adelanta que Vidales jugará en Universitario.", vidales, "vidales"),
  post("2129240898248523944", "MelgarOficial", "2026-12-05T10:46", "Jhonny Vidales",
    "Melgar se despide de Vidales. El club no menciona su próximo destino.", vidales, "vidales", true),
];

export function forMove(clubId, category, player) {
  return selectPosts(clubId).filter(p => p.clubs[clubId] === category && p.player === player);
}
export function selectPosts(clubId = "", account = "") {
  return posts.filter(p => (!clubId || Object.hasOwn(p.clubs, clubId)) &&
    (!account || p.handle === account)).sort((a,b) => Date.parse(b.date)-Date.parse(a.date));
}

// This directory is editorial. A recommendation is not a live subscription,
// an accuracy score, or permission to publish every post from an account.
function source(handle, type, reason, article = "", review = false) {
  return { handle, name: accounts[handle], type, reason, review,
    profile: "https://x.com/" + handle, evidence: article ? articles[article] : "" };
}
const reporter = (handle, reason, article = "", review = false) =>
  source(handle, "Periodista", reason, article, review);
export function clubAnnouncement(id, category, player) {
  if (!["altas","bajas"].includes(category)) return undefined;
  return forMove(id,category,player).find(p => p.official && ownerOf(p.handle) === id);
}

export function clubSource(id) {
  if (!Object.hasOwn(channels,id)) return null;
  return source(channels[id], "Club", "Fuente oficial para anuncios y despedidas de este equipo.");
}

const coverage = {
  uni: [
    reporter("JulianCaperaB","Cubrió la opción de Deportivo Cali para Jairo Concha.","capera"),
    reporter("PSierraR", "Desde Colombia siguió la propuesta a Millonarios por Rodrigo Ureña.", "pipe"),
    reporter("CristhianFanrr2", "Cubrió las conversaciones de Bryan Reyna con Cienciano.", "reyna"),
    reporter("gianfzelaya", "Seguimiento de posibles incorporaciones internacionales. En evaluación.", "", true),
    reporter("Gustavo_p4", "Detalló el fichaje de Jean Carlo Olivares y la cesión a Juan Pablo II.", "olivares"),
    reporter("gersoncuba2603", "Adelantó la llegada de Jhonny Vidales antes del anuncio de la U.", "vidales"),
    reporter("olsendeportes", "Mercado colombiano. Informó sobre la situación contractual de Rodrigo Ureña.", "urena"),
  ],
  ali: [
    reporter("Aaron_virhuez","Informó sobre el futuro de Pedro Gallese en Deportivo Cali.","virhuez"),
    reporter("ferchohurtado22","Consultó al vicepresidente de Deportivo Cali por la cláusula de Gallese.","hurtado"),
    reporter("FrancoLostaunau","Seguimiento a los posibles refuerzos de la selección peruana para Alianza.","franco",true),
    reporter("luissfabiani", "Sigue a Corinthians en Brasil. Informó sobre la negociación por André Carrillo.", "fabiani"),
    reporter("kevin23pacheco", "Reportó el acuerdo verbal con André Carrillo.", "carrillo"),
    reporter("CHELONETA10", "Siguió las gestiones por Pedro Gallese y la posible cesión de Josué Estrada.", "gallese"),
    reporter("theatharis", "Informó sobre las conversaciones por Juan Fedorco.", "fedorco"),
    reporter("Gonza1583", "Reportó la propuesta de San Martín a Jean Pierre Archimbaud.", "santos"),
  ],
  mel: [
    reporter("CHELONETA10", "Reportó el interés de Melgar por Jean Pierre Archimbaud.", "archi"),
    reporter("calobeto11", "Cobertura de Melgar en Arequipa para RPP. Siguió la llegada de Alejandro Pósito."),
    reporter("HEstremadoyro", "Corresponsal de L1 Max en Arequipa. Útil para contrastar novedades del plantel.", "", true),
    reporter("MacedoJeronimo", "Adelantó el acuerdo con Oswaldo Valenzuela y la duración del contrato.", "valenzuela"),
  ],
  cri: [
    reporter("CristhianFanrr2", "Siguió el futuro de Jair Moretti. La negociación con ADT cambió de rumbo.", "adt"),
    reporter("Denilson_Jarde", "Adelantó el fichaje de Alec Deneumostier para la zaga celeste.", "deneumostier"),
    reporter("JeanMartinD", "Cubrió las negociaciones para renovar con Christofer Gonzales.", "canchita"),
    source("RPPDeportes", "Medio", "Entrevistas a la dirigencia. Julio César Uribe habló sobre Deneumostier y Arancibia.", "uribe"),
  ],
  cie: [
    reporter("CristhianFanrr2", "Reportó conversaciones con Bryan Reyna.", "reyna"),
    reporter("MacedoJeronimo", "Reportó el acuerdo con Alexis Arias tras su paso por Comerciantes Unidos.", "chaka"),
    reporter("Gusadro", "Cubrió la incorporación de Orlando Núñez a Cienciano.", "nunez"),
    reporter("AndresCaba04", "Mercado boliviano. Reportó la posible llegada de Roberto Hinojoza desde Blooming.", "hinojoza"),
    source("Ciencianista", "Comunidad", "Pistas de la hinchada. La referencia en X sobre Christian Cueva es de 2024.", "cueva", true),
  ],
  sba: [
    reporter("CLMerlo", "Anticipó la llegada de Lucas Pratto desde Coquimbo Unido.", "prattoReports"),
    reporter("RodrigoRoblesB3", "Siguió las negociaciones con Pratto para el centenario de Boys.", "prattoReports"),
    reporter("MacedoJeronimo", "Detalló el posible vínculo de Ariel Muñoz para el centenario.", "munoz"),
    reporter("DiegoSotomayor7", "Informó sobre el regreso de Sebastián Aranda desde Letonia.", "aranda"),
    source("PortalRosado", "Comunidad", "Actualidad institucional y seguimiento de la licencia del club chalaco."),
  ],
};

export const radar = Object.fromEntries(Object.keys(channels).map(id =>
  [id, [clubSource(id), ...(coverage[id] ?? [])]]
));
export const regional = [
  reporter("urieliugt", "Seguimiento de movimientos entre Perú y otros mercados sudamericanos.", "", true),
  reporter("lucas_rossafa", "Mercado brasileño y posibles movimientos vinculados a Perú.", "", true),
];
export const allSources = [...Object.values(radar).flat(), ...regional];

// Reviewed context. A denial of talks on a specific date does not close the transfer.
export const developments = [
  {player:"Jean Pierre Archimbaud", clubs:["ali","mel","usm"], events:[
    {date:"2026-12-15", label:"Interés de Melgar", source:"Marcello Merizalde", url:"https://x.com/CHELONETA10/status/2132840960937570376",
      detail:"Se reportó interés de Melgar por el mediocampista."},
    {date:"2026-12-25", label:"Interés de San Martín", source:"Manuel Gonzalo", url:"https://x.com/Gonza1583/status/2136675714229326075",
      detail:"Gonzalo informó de una propuesta de San Martín."},
    {date:"2026-12-28", label:"Baja anunciada", source:"Alianza Lima", url:"https://x.com/ClubALoficial/status/2137713451585638404",
      detail:"Alianza se despidió de Archimbaud sin confirmar destino."},
    {date:"2026-12-29", label:"Alta anunciada", source:"FBC Melgar", url:"https://x.com/MelgarOficial/status/2137921202526081465",
      detail:"Melgar confirmó su regreso a Arequipa."},
  ]},
  {player:"Pedro Gallese", clubs:["ali"], events:[
    {date:"2026-12-02", label:"Desmentido de ese día", source:"Jessica Barrios · Bolavip", url:articles.cali,
      detail:"Juan Pablo Cobo, director deportivo de Deportivo Cali, negó que Alianza se hubiera acercado hasta esa fecha."},
    {date:"2026-12-22T14:08:00-05:00", label:"Condición de salida", source:"Fernando Hurtado", url:"https://x.com/ferchohurtado22/status/2135452380434927695",
      detail:"En conferencia, Deportivo Cali indicó que la salida requería pagar la cláusula."},
    {date:"2026-12-22T18:27:00-05:00", label:"Gestión posterior", source:"Marcello Merizalde", url:"https://x.com/CHELONETA10/status/2135517601316888951",
      detail:"Merizalde reportó que el pago de la cláusula seguía pendiente."},
  ]},
  {player:"Jair Moretti", clubs:["cri","adt","cus"], events:[
    {date:"2026-12-13", label:"Destino inicial", source:"Cristhian Fanárraga · Líbero", url:articles.adt,
      detail:"Se reportó un posible préstamo de Sporting Cristal a ADT."},
    {date:"2026-12-17", label:"Cambio de destino", source:"Fútbol Peruano", url:articles.cusco,
      detail:"Tras complicarse la negociación con ADT, la prensa señaló a Cusco FC como nuevo destino."},
  ]},
];

export const radarTeams = Object.keys(radar);
export const sourceCount = new Set(allSources
  .filter(s => s.type !== "Club").map(s => s.handle.toLowerCase())).size;
