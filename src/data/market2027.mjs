import { clubAnnouncement } from "./xPosts2027.mjs";
import { seasonTable } from "./archive2026.mjs";

// Editorial snapshot. The market directory does not define the championship roster.
export const cutoff = "29 dic 2026";
const sources = {
  archMel: { label:"Andina", url:"https://andina.pe/agencia/noticia-el-fbc-melgar-hizo-oficial-fichaje-del-mediocampista-jean-pierre-archimbaud-1105434.aspx" },
  estradaExit: { label:"RPP", url:"https://rpp.pe/futbol/descentralizado/alianza-lima-anuncio-la-salida-de-josue-estrada-fichajes-liga-1-noticia-1724902" },
  nunez: { label:"Cienciano", url:"https://cienciano.com/2026/12/06/orlando-nunez-es-nuevo-refuerzo-de-cienciano/" },
  concha: { label:"El Comercio", url:"https://elcomercio.pe/deporte-total/futbol-peruano/universitario-jairo-concha-podria-dejar-la-u-fecha-limite-de-su-decision-y-la-opcion-de-deportivo-cali-noticia/?outputType=amp" },
  choi: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/liga-1-deportivo-moquegua-suma-un-nuevo-refuerzo-para-2027-618277" },
  vidales: { label: "Depor", url: "https://depor.com/futbol-peruano/descentralizado/universitario-jhonny-vidales-es-anunciado-como-refuerzo-para-el-2027-liga-1-fichajes-noticia/" },
  carrillo: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/andre-carrillo-volvera-a-alianza-lima-en-2027-tiene-acuerdo-de-palabra-por-dos-temporadas-noticia-1724067?itlk=ikmasleido" },
  gallese: { label: "El Comercio", url: "https://elcomercio.pe/deporte-total/futbol-peruano/alianza-lima-andre-carrillo-listo-y-pedro-gallese-con-pie-y-medio-las-gestiones-paso-a-paso-en-alianza-para-repatriar-a-dos-mundialistas-y-sonar-con-el-bicampeonato-noticia/" },
  urena: { label: "Deportes RCN", url: "https://www.deportesrcn.com/futbol/liga-betplay/rodrigo-urena-podria-regresar-a-universitario-mariano-olsen-revelo-novedades-160980" },
  tapia: { label: "El Comercio", url: "https://elcomercio.pe/deporte-total/futbol-peruano/renato-tapia-en-la-mira-de-alianza-lima-y-sporting-cristal-como-negocia-su-futuro-y-por-que-se-resiste-a-la-liga-1-pese-a-que-no-juega-desde-octubre-noticia/" },
  mora: { label: "El Futbolero", url: "https://www.elfutbolero.com.pe/liga1/boys-rechazo-la-oferta-de-alianza-por-mora-si-alianza-lo-quiere-tendra-que-negociar-20261227.html" },
  antoni: { label: "Infobae", url: "https://www.infobae.com/peru/deportes/2026/12/24/mateo-antoni-no-seguira-en-alianza-lima-zaguero-uruguayo-se-marcha-tras-conquistar-el-titulo-nacional/" },
  archExit: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/alianza-lima-anuncio-la-salida-de-jean-pierre-archimbaud-noticia-1724757" },
  archimbaud: { label: "Infobae", url: "https://www.infobae.com/peru/deportes/2026/12/27/jean-pierre-archimbaud-entra-al-radar-de-la-universidad-san-martin-tras-caerse-las-conversaciones-con-adrian-quiroz/" },
  melarch: { label: "El Futbolero", url: "https://www.elfutbolero.com.pe/liga1/cartagena-llega-para-firmar-por-alianza-y-archimbaud-pretendido-por-melgar-podria-salir-20261222.html" },
  reyna: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/universitario-bryan-reyna-y-la-palabra-de-directivo-de-belgrano-por-nuevo-prestamo-a-la-espera-de-propuestas-noticia-1724453?itlk=ikmasleido" },
  estrada: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/universidad-san-martin-acuerda-el-prestamo-de-josue-estrada-lateral-campeon-con-alianza-lima-que-busca-recuperar-continuidad-618219" },
  burlamaqui: { label: "El Diez", url: "https://www.eldiez.com.pe/alianza-lima/alessandro-burlamaqui-se-va-de-alianza-lima-y-fichara-por-club-de-portugal-que-juega-europa-league-noticia/" },
  cruz: { label: "Infobae", url: "https://www.infobae.com/peru/deportes/2026/12/25/tras-ser-campeon-con-alianza-lima-en-la-liga-1-2026-angel-de-la-cruz-cambia-de-equipo-cual-sera-su-nuevo-club/?outputType=amp-type" },
  reque: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/universitario-tomo-una-decision-sobre-el-futuro-de-juan-manuel-requena-para-el-2027-616895" },
  fara: { label: "Andina", url: "https://andina.pe/agencia/noticia-universitario-deportes-anuncio-salida-del-zaguero-argentino-cain-fara-1104693.aspx" },
  fertoli: { label: "Andina", url: "https://andina.pe/agencia/noticia-universitario-deportes-anuncio-salida-del-argentino-hector-fertoli-1103860.aspx" },
  dulanto: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/universitario-se-despidio-de-gustavo-dulanto-y-confirmo-su-salida-para-el-2027-617108" },
  alcedo: { label: "Cienciano", url: "https://cienciano.com/2026/12/22/flavio-alcedo-jugara-en-cienciano-este-2027/" },
  posito: { label: "Líbero", url: "https://libero.pe/futbol-peruano/sporting-cristal/2026/12/15/sporting-cristal-presto-uno-de-sus-futbolistas-todo-2027-refuerzo-de-melgar-159465" },
  erustes: { label: "El Pueblo", url: "https://diarioelpueblo.com.pe/2026/12/16/erustes-descarta-regreso-a-fbc-melgar-y-firma-por-garcilaso/" },
  tevez: { label: "Depor", url: "https://depor.com/futbol-peruano/descentralizado/juan-tevez-podria-ser-nuevo-delantero-de-los-chankas-de-andahuaylas-para-la-liga-1-noticia/?outputType=amp" },
  cedron: { label: "El Diez", url: "https://www.eldiez.com.pe/liga-1/victor-cedron-anuncio-una-importante-decision-sobre-su-futuro-en-liga-1-me-despido-adt-noticia/" },
  rodriguez: { label: "Depor", url: "https://depor.com/futbol-peruano/descentralizado/universitario-jhefferson-rodriguez-termino-su-contrato-con-el-equipo-merengue-y-tiene-conversaciones-avanzadas-para-firmar-por-juan-pablo-ii-fichajes-liga-1-2027-noticia/?outputType=amp" },
  aranda: { label: "El Futbolero", url: "https://www.elfutbolero.com.pe/liga1/sebastian-aranda-volveria-a-sport-boys-desde-letonia-y-seria-el-primer-refuerzo-del-centenario-20261114.html" },
  rpp: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/fichajes-de-la-liga-1-2027-contrataciones-altas-y-bajas-en-el-mercado-de-pases-de-la-liga-peruana-alianza-lima-universitario-sporting-cristal-sport-boys-cienciano-noticia-1719966" },
  ruidias: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/sport-huancayo-refuerza-su-defensa-para-disputar-la-liga-1-618281" },
  olivares: { label: "El Futbolero", url: "https://www.elfutbolero.com.pe/liga1/universitario-ficho-por-dos-temporadas-a-jean-carlo-olivares-y-lo-cedera-a-juan-pablo-ii-20261227.html" },
  mercado: { label: "La Chalaca", url: "https://www.lachalaca.net/fichajes-liga-1-2027/" },
  gruezo: { label: "Universitario", url: "https://universitario.pe/noticias/jerarquia-internacional-para-el-mediocampo-carlos-gruezo-es-nuevo-refuerzo-de-universitario" },
  carabali: { label: "Universitario", url: "https://universitario.pe/noticias/un-campeon-vuelve-a-casa-jose-carabali-se-suma-como-refuerzo-de-universitario" },
  llontop: { label: "Universitario", url: "https://universitario.pe/noticias/mathias-llontop-se-convierte-en-nuevo-jugador-de-universitario-de-deportes" },
  ade: { label: "Universitario", url: "https://universitario.pe/noticias/un-mundialista-con-adn-campeon-ricardo-ade-es-nuevo-refuerzo-de-universitario" },
  rojas: { label: "Universitario", url: "https://universitario.pe/noticias/alvaro-rojas-se-reincorpora-al-primer-equipo-de-universitario" },
  lupu: { label: "Universitario", url: "https://universitario.pe/noticias/hernan-lupu-vuelve-a-casa-para-defender-la-camiseta-de-universitario" },
  cartagena: { label: "Alianza Lima", url: "https://clubalianzalima.com.pe/noticias/wilder-cartagena-regresa-a-alianza-lima/" },
  arrasco: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/alianza-lima-anuncio-la-incorporacion-de-mauricio-arrasco-fichajes-noticia-1724317" },
  cristal: { label: "RPP", url: "https://rpp.pe/futbol/descentralizado/sporting-cristal-presento-a-sus-fichajes-de-cara-a-la-temporada-2027-santiago-arias-francisco-arancibia-erick-canales-y-alec-deneumostier-noticia-1724582" },
  pratto: { label: "Depor", url: "https://depor.com/futbol-peruano/descentralizado/lucas-pratto-sport-boys-mensaje-para-los-hinchas-tras-ser-anunciado-para-la-temporada-2027-de-la-liga-1-video-noticia/" },
  melgar: { label: "Correo", url: "https://elcomercio-diariocorreo-prod.cdn.arcpublishing.com/deportes/melgar-oficializa-los-fichajes-de-jose-rivera-y-alejandro-posito-noticia/" },
  grados: { label: "El Pueblo", url: "https://diarioelpueblo.com.pe/2026/12/02/12-1-el-fbc-melgar-contrata-un-volante-y-un-arquero/" },
  caceda: { label: "Cienciano", url: "https://cienciano.com/2026/12/03/carlos-caceda-es-nuevo-portero-de-cienciano/" },
  zanelatto: { label: "Cienciano", url: "https://cienciano.com/2026/12/12/franco-zanelatto-es-nuevo-futbolista-de-cienciano/" },
  ancajima: { label: "Cienciano", url: "https://cienciano.com/2026/12/05/cienciano-anuncio-el-retorno-de-hugo-ancajima/" },
  arias: { label: "Cienciano", url: "https://cienciano.com/2026/11/29/alexis-arias-es-nuevo-refuerzo-de-cienciano/" },
  moquegua: { label: "Fútbol Peruano", url: "https://www.futbolperuano.com/liga-1/noticias/deportivo-moquegua-presento-a-sus-nuevos-refuerzos-para-la-temporada-2027-615920" },
  caparo: { label: "El Sol del Cusco", url: "https://diarioelsolcusco.pe/articulos/cusco-fc-concreta-el-regreso-de-henry-caparo-como-su-octavo-refuerzo-para-la-temporada-2027" },
  mimbela: { label: "Infobae", url: "https://www.infobae.com/peru/deportes/2026/12/16/la-vuelta-de-willyan-mimbela-a-la-liga-1-el-equipo-que-lo-contrato-para-disputar-la-temporada-2027/" },
};

function arrival(player, from, announcement = null, kind = "Alta", report = "mercado") {
  return { player, from, kind, announced: Boolean(announcement), source: sources[announcement ?? report] };
}

const directory = [
  { id: "ali", name: "Alianza Lima", slug: "alianza-lima", moves: [
    arrival("Wilder Cartagena", "Orlando City", "cartagena"),
    arrival("Mauricio Arrasco", "FC Cajamarca", "arrasco"),
  ] },
  { id: "uni", name: "Universitario", slug: "universitario", moves: [
    arrival("Jhonny Vidales", "Melgar", "vidales"),
    arrival("Carlos Gruezo", "Santos Laguna", "gruezo"),
    arrival("José Carabalí", "LDU de Quito", "carabali"),
    arrival("Mathías Llontop", "Sport Boys", "llontop"),
    arrival("Ricardo Adé", "LDU de Quito", "ade"),
    arrival("Álvaro Rojas", "Juan Pablo II", "rojas", "Retorno"),
    arrival("Hernán Lupú", "Alianza Atlético", "lupu"),
  ] },
  { id: "cri", name: "Sporting Cristal", slug: "sporting-cristal", moves: [
    arrival("Santiago Arias", "Cienciano", "cristal"),
    arrival("Erick Canales", "Deportivo Garcilaso", "cristal"),
    arrival("Alec Deneumostier", "Melgar", "cristal"),
    arrival("Francisco Arancibia", "Deportivo Garcilaso", "cristal"),
  ] },
  { id: "mel", name: "FBC Melgar", slug: "melgar", moves: [
    arrival("Jean Pierre Archimbaud", "Alianza Lima", "archMel"),
    arrival("Juan David Lucumí", "ADT"),
    arrival("Carlos Grados", "Deportivo Moquegua", "grados"),
    arrival("Oswaldo Valenzuela", "Cusco FC", "grados"),
    arrival("Carlos Legario", "Agropecuario", null, "Préstamo"),
    arrival("Piero Magallanes", "Sport Huancayo"),
    arrival("Alejandro Pósito", "Sporting Cristal", "posito", "Préstamo"),
    arrival("José Rivera", "Universitario", "melgar"),
  ] },
  { id: "cie", name: "Cienciano", slug: "cienciano", moves: [
    arrival("Carlos Cáceda", "Melgar", "caceda"),
    arrival("Franco Zanelatto", "Melgar", "zanelatto"),
    arrival("Juan José Rodríguez", "Comerciantes Unidos"),
    arrival("Alexis Arias", "Comerciantes Unidos", "arias"),
    arrival("Renato Rojas", "Comerciantes Unidos"),
    arrival("Hugo Ancajima", "Juan Pablo II", "ancajima"),
    arrival("Orlando Núñez", "ADT", "nunez"),
    arrival("Cristian Vega", "Universidad San Martín"),
    arrival("Flavio Alcedo", "Sporting Cristal", "alcedo", "Préstamo"),
  ] },
  { id: "sba", name: "Sport Boys", slug: "sport-boys", moves: [
    arrival("Germán Díaz", "Alianza Atlético"),
    arrival("Lucas Pratto", "Coquimbo Unido", "pratto"),
    arrival("Ariel Muñoz", "Alianza Atlético"),
    arrival("Emerson Leao Alvarado", "Pacífico"),
    arrival("Santiago Berckemeyer", "Barranco City"),
  ] },
  { id: "adt", name: "ADT", slug: "adt", moves: [
    arrival("Rick Campodónico", "Sport Huancayo"),
    arrival("Nadhir Colunga", "Cienciano"),
  ] },
  { id: "aas", name: "Alianza Atlético", slug: "alianza-atletico", moves: [
    arrival("Carlos Meza", "FC Cajamarca"),
    arrival("Ayrthon Quintana", "Los Chankas"),
    arrival("Neri Bandiera", "Cienciano"),
    arrival("Shariff Ramírez", "Deportivo Garcilaso"),
    arrival("Joel Quispe", "César Vallejo"),
    arrival("Ricardo Bettocchi", "UTC"),
    arrival("Juan Yangali", "San Telmo"),
    arrival("Rodrigo Velázquez", "San Martín de Burzaco"),
    arrival("Adrián Cáceres", "Universitario"),
    arrival("Ángel de la Cruz", "Alianza Lima", null, "Préstamo", "cruz"),
  ] },
  { id: "gra", name: "Atlético Grau", slug: "atletico-grau", moves: [
    arrival("Brandon Palacios", "FC Cajamarca", "mercado"),
    arrival("Gonzalo Paz", "Nueva Chicago"),
    arrival("Luciano Fernández", "Central Español"),
  ] },
  { id: "man", name: "Carlos A. Mannucci", slug: "carlos-mannucci", moves: [
    arrival("Anthony Gordillo", "Alianza Atlético"),
    arrival("Andy Vidal", "Cusco FC"),
    arrival("Carlos Cortés", "Internacional de Palmira"),
    arrival("Marlon Balanta", "Real Cartagena"),
  ] },
  { id: "com", name: "Comerciantes Unidos", slug: "comerciantes-unidos", moves: [
    arrival("Johan Ayala", "Unión Comercio"),
    arrival("Pedro Ibáñez", "Sport Huancayo"),
    arrival("Valentino Delgado", "Academia Cantolao"),
  ] },
  { id: "cus", name: "Cusco FC", slug: "cusco-fc", moves: [
    arrival("Christian Valladolid", "Alianza Atlético"),
    arrival("Daniel Prieto", "Alianza Atlético"),
    arrival("Gonzalo Rizzo", "Los Chankas"),
    arrival("Henry Caparó", "", "caparo"),
    arrival("Jair Moretti", "Sporting Cristal", null, "Préstamo"),
    arrival("Sebastián Enciso", "FC Cajamarca"),
    arrival("Gilmar Paredes", "UTC"),
    arrival("Sebastián Gonzales Zela", "Inter Toronto"),
    arrival("Andy Velasco", "Independiente del Valle"),
    arrival("Nicolás Marotta", "Recoleta"),
    arrival("Diego Carabaño", "Sport Huancayo", "mercado"),
  ] },
  { id: "gar", name: "Deportivo Garcilaso", slug: "deportivo-garcilaso", moves: [
    arrival("Alexis Cossio", "Comerciantes Unidos"),
    arrival("Piero Guzmán", "Comerciantes Unidos"),
    arrival("Pablo Erustes", "Melgar", "erustes", "Préstamo"),
    arrival("Gilmar Rodríguez", "Carlos A. Mannucci"),
    arrival("Sebastián Amasifuén", "Unión Comercio"),
    arrival("Yuri Casermeiro", "Central Córdoba", "mercado"),
  ] },
  { id: "moq", name: "Deportivo Moquegua", slug: "deportivo-moquegua", moves: [
    arrival("Gu-rum Choi", "Cusco FC", "choi"),
    arrival("Alexandro Fanárraga", "Sporting Cristal", "choi"),
    arrival("Juan Cruz Bolado", "Santiago Morning", "choi"),
    arrival("Jean Chalá", "San Antonio", "choi"),
    arrival("Jairo Villalpando", "Atenas de San Carlos", "choi"),
    arrival("Matías Rigoleto", "Oriental", "choi"),
    arrival("Frankchesco García", "ASA de Chancay", "choi"),
    arrival("Sebastián Arequipeño", "ASA de Chancay", "moquegua"),
    arrival("Malcom Correa", "Unión Minas", "moquegua"),
    arrival("William Falcón", "Sporting Company", "moquegua"),
    arrival("Francesco Cavagna", "UTC", "mercado"),
    arrival("Iarley Alayo", "ADT", "mercado"),
  ] },
  { id: "jpi", name: "Juan Pablo II College", slug: "juan-pablo-ii", moves: [
    arrival("Jean Carlo Olivares", "Universitario", null, "Préstamo", "olivares"),
    arrival("Adrián Quiroz", "Universitario", null, "Préstamo"),
  ] },
  { id: "cha", name: "Los Chankas", slug: "los-chankas", moves: [
    arrival("Josueé Herrera", "Comerciantes Unidos"),
    arrival("Édgar Lastre", "Deportivo Moquegua"),
    arrival("Jimmy Pérez", "Alianza Atlético"),
    arrival("Valentino Balbuena", "Sport Huancayo"),
    arrival("Willyan Mimbela", "Unión Comercio", "mimbela"),
    arrival("Isaac Camargo", "Boyacá Chicó"),
    arrival("Quembol Guadalupe", "Deportivo Llacuabamba"),
    arrival("Diego Sánchez", "Deportivo Llacuabamba"),
    arrival("Daniel Pinedo", "Comerciantes FC"),
    arrival("Valentino Mattos", "Unión Santo Domingo"),
    arrival("Matías Villalta", "Estudiantil CNI"),
  ] },
  { id: "shu", name: "Sport Huancayo", slug: "sport-huancayo", moves: [
    arrival("Marlon Ruidías", "Cusco FC", null, "Alta", "ruidias"),
    arrival("Marcos Lliuya", "UTC"),
    arrival("Franchesco Flores", "Alianza Atlético"),
    arrival("Jorge Palomino", "Los Chankas"),
    arrival("Michel Rasmussen", "FC Cajamarca"),
    arrival("Juan Pablo Carranza", "Unión Minas"),
    arrival("Nicolás Fernández", "Curicó Unido"),
    arrival("Lucas Cano", "All Boys"),
  ] },
  { id: "usm", name: "Universidad San Martín", slug: "san-martin", moves: [
    arrival("Tomás Martínez", "Barcelona SC"),
    arrival("Máximo Alonso", "Central Español"),
    arrival("Arley Rodríguez", "FC Cajamarca"),
    arrival("Paolo Reyna", "Universitario", null, "Préstamo"),
    arrival("Ángelo Campos", "UTC"),
  ] },
];

// For moves between two covered teams, the departure uses the exact same
// source as the arrival. Ends of loans at third clubs are separate events.
function exit(player, ref = "mercado", kind = "Baja", to = "", announced = false) {
  return { player, to, kind, announced, source: sources[ref] };
}
const otherExits = {
  ali: [
    exit("Josué Estrada", "estradaExit"),
    exit("Mateo Antoni", "antoni", "Fin de préstamo", "Argentinos Juniors"),
    exit("Alessandro Burlamaqui", "burlamaqui", "Baja", "Torreense"),
  ],
  uni: [
    exit("Aldo Corzo", "mercado", "Retiro", "", true),
    exit("Héctor Fértoli", "fertoli", "Fin de préstamo", "Racing Club", true),
    exit("Caín Fara", "fara", "Baja", "", true),
    exit("Gustavo Dulanto", "dulanto", "Baja", "", true),
    exit("Jorge Gutiérrez", "mercado", "Baja", "", true),
    exit("Jhefferson Rodríguez", "mercado", "Fin de contrato", "", true),
    exit("Juan Manuel Requena", "reque"),
  ],
  cri: [
    ...["Martín Távara", "Cristian Benavente", "Juan Cruz González", "Gabriel Santana"]
      .map(player => exit(player, "mercado", "Baja", "", true)),
    exit("Henry Caparó", "mercado", "Baja", "Cusco FC"),
    exit("Farid Rojas", "mercado", "Fin de contrato"),
    exit("Iván Spoljarić", "mercado", "Préstamo"),
  ],
  mel: [exit("Jesús Alcántar", "mercado", "Baja", "Xolos de Tijuana"), exit("Marcos Portillo", "rpp")],
  cie: [exit("Juan Romagnoli"), exit("Marcos Martinich")],
  sba: [
    exit("Pablo Erustes", "erustes", "Fin de préstamo", "Melgar"),
    ...["Erick Gonzales", "Federico Illanes", "Jeferson Nolasco", "Nilson Loyola", "Renzo Alfani", "Rolando Díaz"]
      .map(player => exit(player, "rpp")),
    exit("Yuriel Celi"),
  ],
  adt: [exit("Víctor Cedrón", "cedron"), exit("John Narváez")],
  aas: ["Valentín Robaldo", "Steven Rivadeneyra", "José María Ingratti", "Jairo Molina", "Jesús Mendieta", "William Guzmán"]
    .map(player => exit(player)),
  gra: ["Elsar Rodas", "Ignacio Tapia", "Lucas Acevedo", "Diego Barreto", "Aamet Calderón",
    "Nicolás Delgadillo", "Freddy Oncoy", "Diego Rodríguez", "Christian Vásquez"].map(player => exit(player)),
  com: [
    exit("Flavio Alcedo", "alcedo", "Fin de préstamo", "Sporting Cristal"),
    exit("Jean Carlo Olivares", "olivares", "Baja", "Universitario"),
  ],
  cus: [exit("Juan Manuel Tévez", "tevez"), exit("Miguel Silveira"), exit("Nicolás Silva"),
    exit("Miguel Aucca"), exit("José Bolívar")],
  moq: [exit("Nicolás Chávez")],
  cha: [exit("Axel Chávez")],
};

// A lead is a club-player link, never a completed transfer. Keep the
// destination tentative even if the departure from another club is known.
function lead(player, stage, note, ref, outgoing = false) {
  return { player, stage, note, source: sources[ref], outgoing };
}
const leads = {
  ali: [
    lead("André Carrillo", "Acuerdo verbal", "RPP reportó un acuerdo por dos temporadas. Falta la firma.", "carrillo"),
    lead("Pedro Gallese", "Gestiones", "Su llegada depende de la salida de Deportivo Cali.", "gallese"),
    lead("Renato Tapia", "Interés", "Alianza consultó por él. El volante prioriza seguir en el exterior.", "tapia"),
    lead("Oslimg Mora", "Oferta rechazada", "Sport Boys rechazó la primera propuesta.", "mora"),
  ],
  uni: [
    lead("Jairo Concha", "Interés", "Deportivo Cali figura como opción. La salida sigue sin confirmarse.", "concha", true),
    lead("Rodrigo Ureña", "Interés", "El regreso requiere un acuerdo con Millonarios.", "urena"),
    lead("Bryan Reyna", "Posible retorno", "Belgrano dejó abierta la opción de otro préstamo.", "reyna"),
  ],
  cri: [lead("Renato Tapia", "Interés", "El volante también fue vinculado a Alianza. Prefiere seguir en el extranjero.", "tapia")],
  sba: [
    lead("Sebastián Aranda", "Posible retorno", "Podría volver luego de su préstamo en el FK Auda.", "aranda"),
    lead("Carlos Solís", "Voceado", "Se menciona al arquero de ADT para el arco rosado.", "mercado"),
    lead("Oslimg Mora", "Oferta rechazada", "Boys rechazó la propuesta de Alianza Lima.", "mora", true),
  ],
  adt: [lead("Carlos Solís", "Voceado", "Sport Boys aparece como posible destino.", "mercado", true)],
  man: [lead("Víctor Cedrón", "Voceado", "Vinculado a Mannucci tras su salida de ADT.", "mercado")],
  com: [
    lead("Didier La Torre", "Voceado", "Vinculado al club de Cutervo desde Cienciano.", "mercado"),
    lead("Pablo Cárdenas", "Voceado", "Se menciona su llegada desde Santiago City.", "mercado"),
  ],
  jpi: [
    lead("Jhefferson Rodríguez", "Conversaciones", "Depor reportó conversaciones para sumarse tras salir de Universitario.", "rodriguez"),
    lead("Camilo Núñez", "Voceado", "Su nombre circula como opción para 2027.", "mercado"),
  ],
  cha: [lead("Juan Manuel Tévez", "Interés", "El delantero figura entre las opciones tras su salida de Cusco FC.", "tevez")],
  usm: [
    lead("Josué Estrada", "Acuerdo reportado", "Préstamo desde Alianza Lima pendiente de anuncio.", "estrada"),
    lead("Yordi Vílchez", "Voceado", "Se menciona su llegada desde FC Cajamarca.", "mercado"),
    lead("Caín Fara", "Voceado", "Posible incorporación tras dejar Universitario.", "mercado"),
  ],
};

export const marketPath = club => "/2027/equipos/" + club.slug;
export const categories = { altas: "Altas", bajas: "Bajas", voceados: "Voceados" };
// Apply evidence after inferring the reverse side of a transfer. A departure
// does not confirm a destination and a signing is not a farewell by the old club.
function withEvidence(id, category, moves) {
  return moves.map(move => {
    const post = clubAnnouncement(id,category,move.player);
    return post ? { ...move, announced:true, officialPost:{ label:"@"+post.handle, url:post.url } } : move;
  });
}
const originIds = new Map(directory.map(c => [c.name, c.id]));
originIds.set("Melgar", "mel");
originIds.set("Juan Pablo II", "jpi");

const places = new Map(seasonTable("acumulada").teams.map((team, i) => [team.id, i]));
const place = club => places.get(club.id) ?? places.size;
export const clubs = [...directory].sort((a, b) =>
  place(a) - place(b) || a.name.localeCompare(b.name, "es")
).map(club => {
  const transfers = directory.flatMap(dest => dest.moves
    .filter(m => originIds.get(m.from) === club.id)
    .map(m => ({
      player: m.player, to: dest.name, source: m.source, announced: m.announced,
      kind: m.kind === "Retorno" ? "Fin de préstamo" : m.kind === "Alta" ? "Baja" : m.kind,
    })));
  const altas = withEvidence(club.id,"altas",club.moves);
  const bajas = withEvidence(club.id,"bajas",[...transfers, ...(otherExits[club.id] ?? [])]);
  return { ...club, moves:altas, altas, bajas,
    voceados: leads[club.id] ?? [] };
});

export const allMoves = clubs.flatMap(c => c.altas);

export function describe(category, m) {
  if (category === "voceados") return (m.outgoing ? "Posible salida" : "Posible llegada") + " · " + m.note;
  if (category === "altas") return m.kind + (m.from ? " · Desde " + m.from : "");
  return m.kind + (m.to ? " · A " + m.to : m.kind === "Retiro" ? "" : " · Destino por confirmar");
}
export const statusOf = (category, m) => category === "voceados" ? m.stage : m.announced ? "Anunciado" : "Reportado";
const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function filterClubs(query, onlyAnnounced, category = "altas") {
  const key = normalize(query);
  return clubs.map(club => {
    const wholeClub = normalize(club.name).includes(key);
    const moves = club[category].filter(m => (!onlyAnnounced || m.announced) &&
      (wholeClub || normalize(m.player).includes(key)));
    return { ...club, moves };
  }).filter(c => c.moves.length);
}
