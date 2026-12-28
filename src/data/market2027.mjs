// Editorial snapshot. The market directory does not define the championship roster.
export const cutoff = "27 dic 2026";
const sources = {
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

function arrival(player, from, announcement = null, kind = "Alta") {
  const source = sources[announcement ?? "mercado"];
  return { player, from, kind, announced: Boolean(announcement), source };
}

export const clubs = [
  { id: "ali", name: "Alianza Lima", slug: "alianza-lima", moves: [
    arrival("Wilder Cartagena", "Orlando City", "cartagena"),
    arrival("Mauricio Arrasco", "FC Cajamarca", "arrasco"),
  ] },
  { id: "uni", name: "Universitario", slug: "universitario", moves: [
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
    arrival("Juan David Lucumí", "ADT"),
    arrival("Carlos Grados", "Deportivo Moquegua", "grados"),
    arrival("Oswaldo Valenzuela", "Cusco FC", "grados"),
    arrival("Carlos Legario", "Agropecuario", null, "Préstamo"),
    arrival("Piero Magallanes", "Sport Huancayo"),
    arrival("Alejandro Pósito", "Sporting Cristal", "melgar"),
    arrival("José Rivera", "Universitario", "melgar"),
  ] },
  { id: "cie", name: "Cienciano", slug: "cienciano", moves: [
    arrival("Carlos Cáceda", "Melgar", "caceda"),
    arrival("Franco Zanelatto", "Melgar", "zanelatto"),
    arrival("Juan José Rodríguez", "Comerciantes Unidos"),
    arrival("Alexis Arias", "Comerciantes Unidos", "arias"),
    arrival("Renato Rojas", "Comerciantes Unidos"),
    arrival("Hugo Ancajima", "Juan Pablo II", "ancajima"),
    arrival("Orlando Núñez", "ADT"),
    arrival("Cristian Vega", "Universidad San Martín"),
    arrival("Flavio Alcedo", "Sporting Cristal", "mercado", "Préstamo"),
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
    arrival("Ángel de la Cruz", "Alianza Lima", null, "Préstamo"),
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
    arrival("Pablo Erustes", "Melgar"),
    arrival("Gilmar Rodríguez", "Carlos A. Mannucci"),
    arrival("Sebastián Amasifuén", "Unión Comercio"),
    arrival("Yuri Casermeiro", "Central Córdoba", "mercado"),
  ] },
  { id: "moq", name: "Deportivo Moquegua", slug: "deportivo-moquegua", moves: [
    arrival("Alexandro Fanárraga", "Sporting Cristal"),
    arrival("Juan Cruz Bolado", "Santiago Morning"),
    arrival("Jean Chalá", "San Antonio"),
    arrival("Jairo Villalpando", "Atenas de San Carlos"),
    arrival("Matías Rigoleto", "Oriental"),
    arrival("Frankchesko García", "ASA de Chancay"),
    arrival("Sebastián Arequipeño", "ASA de Chancay", "moquegua"),
    arrival("Malcom Correa", "Unión Minas", "moquegua"),
    arrival("William Falcón", "Sporting Company", "moquegua"),
    arrival("Francesco Cavagna", "UTC", "mercado"),
    arrival("Iarley Alayo", "ADT", "mercado"),
  ] },
  { id: "jpi", name: "Juan Pablo II College", slug: "juan-pablo-ii", moves: [
    arrival("Jean Carlo Olivares", "Universitario", null, "Préstamo"),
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

export const marketPath = club => "/2027/equipos/" + club.slug;
export const allMoves = clubs.flatMap(c => c.moves);
const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function filterClubs(query, onlyAnnounced) {
  const key = normalize(query);
  return clubs.map(club => {
    const wholeClub = normalize(club.name).includes(key);
    const moves = club.moves.filter(m => (!onlyAnnounced || m.announced) &&
      (wholeClub || normalize(m.player).includes(key)));
    return { ...club, moves };
  }).filter(c => c.moves.length);
}
