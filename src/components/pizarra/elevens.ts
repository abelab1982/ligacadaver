// Historical starting XIs. These are editable reference layouts, not current squads.
// Each row runs left-to-right when attacking up the pitch.
const sources: Record<string, string> = {
  ali: "https://www.futbolperuano.com/liga-1/alianza-lima-vs-universitario-de-deportes-13-diciembre-2026-playoffs-liga-1-peru-m3277135",
  cis: "https://www.futbolperuano.com/liga-1/sporting-cristal-vs-cienciano-22-noviembre-2026-liga-1-peru---torneo-clausura-m3244017",
  aas: "https://www.futbolperuano.com/liga-1/alianza-atletico-vs-fbc-melgar-18-noviembre-2026-liga-1-peru---torneo-clausura-m3244008",
  com: "https://www.futbolperuano.com/liga-1/comerciantes-unidos-vs-sport-boys-15-noviembre-2026-liga-1-peru---torneo-clausura-m3244014",
  cus: "https://www.futbolperuano.com/liga-1/cusco-futbol-club-vs-adt-tarma-16-noviembre-2026-liga-1-peru---torneo-clausura-m3244012",
  jpi: "https://www.futbolperuano.com/liga-1/juan-pablo-ii-vs-deportivo-garcilaso-15-noviembre-2026-liga-1-peru---torneo-clausura-m3244013",
  shu: "https://www.futbolperuano.com/liga-1/sport-huancayo-vs-universitario-de-deportes-22-noviembre-2026-liga-1-peru---torneo-clausura-m3244016",
  moq: "https://www.futbolperuano.com/liga-1/deportivo-moquegua-vs-atletico-grau-16-noviembre-2026-liga-1-peru---torneo-clausura-m3244015",
  utc: "https://www.futbolperuano.com/liga-1/utc-cajamarca-vs-los-chankas-16-noviembre-2026-liga-1-peru---torneo-clausura-m3244011",
  fcc: "https://www.futbolperuano.com/liga-1/alianza-lima-vs-fc-cajamarca-21-noviembre-2026-liga-1-peru---torneo-clausura-m3244010",
  man: "https://libero.pe/futbol-peruano/segunda-division/2026/12/12/ada-jaen-vs-carlos-mannucci-en-vivo-repechaje-final-de-liga-2-2026-via-bicolor-premium-ascenso-410508",
  usm: "https://rpp.pe/futbol/segunda-division/union-comercio-vs-san-martin-en-vivo-a-que-hora-juegan-y-donde-ver-la-semifinal-de-vuelta-liga-2-bicolor-partidos-de-hoy-noticia-1719040",
};
export const elevens: Record<string, { match: string; source: string; formation: string; lineup: string }> =
  {};
function add(id: string, game: string, match: string, formation: string, lineup: string) {
  elevens[id] = { source: sources[game], match, formation, lineup };
}
add(
  "ali",
  "ali",
  "Final vs. Universitario",
  "5-3-2",
  "1 Duarte|13 Huamán|2 Díaz|6 Garcés|3 Antoni|17 Advíncula|20 Vélez|5 Pavez|7 Gaibor|8 Castillo|99 Girotti",
);
add(
  "uni",
  "ali",
  "Final vs. Alianza Lima",
  "3-5-2",
  "1 Romero|5 Di Benedetto|3 Riveros|2 Fara|33 Inga|17 Concha|10 Calcaterra|19 Flores|21 Guivin|11 Rivera|30 Alzugaray",
);
add(
  "cri",
  "cis",
  "Clausura vs. Cienciano",
  "4-2-3-1",
  "1 Enríquez|96 Abram|5 Lutiger|20 Araujo|8 Sosa|25 Távara|6 Álvarez|16 Iberico|23 Castro|7 González|29 Barcos",
);
add(
  "cie",
  "cis",
  "Clausura vs. Cristal",
  "4-2-3-1",
  "1 Falcón|16 Martinich|3 Becerra|13 Núñez|22 Cabello|29 Robles|88 Barreto|11 Bandiera|17 Sandoval|7 Souza|21 Garcés",
);
add(
  "aas",
  "aas",
  "Clausura vs. Melgar",
  "4-2-3-1",
  "95 Prieto|24 Gordillo|6 Luján|2 Suárez|21 Perleche|37 Delgado|15 Lupú|17 Penilla|27 Ingratti|11 Larios|29 Molina",
);
add(
  "mel",
  "aas",
  "Clausura vs. Alianza Atlético",
  "4-2-3-1",
  "21 Cabezudo|27 Cabanillas|3 González|23 Escobar|33 Lazo|25 Minda|24 Tandazo|45 Zegarra|10 Quagliata|7 Bordacahar|11 Vidales",
);
add(
  "shu",
  "shu",
  "Clausura vs. Universitario",
  "4-2-3-1",
  "12 Zamudio|2 Ángeles|26 Gaona|70 Valoyes|16 Falconí|8 Carabaño|22 Salcedo|23 Magallanes|10 Luján|11 Sanguinetti|97 Porozo",
);
add(
  "gar",
  "jpi",
  "Clausura vs. Juan Pablo II",
  "4-4-2",
  "1 Zubczuk|20 Rosell|19 Gómez|2 Salazar|55 Canales|24 Olivares|8 González|27 Ascues|23 Moreno|9 Castelli|7 Ríos",
);
add(
  "jpi",
  "jpi",
  "Clausura vs. Garcilaso",
  "4-1-4-1",
  "23 Vega|19 Reyna|3 Sánchez|31 Toledo|2 Ancajima|14 Carhuallanqui|79 Goicochea|15 Ramírez|37 Rojas|20 Bazán|89 Pósito",
);
add(
  "com",
  "com",
  "Clausura vs. Sport Boys",
  "4-2-3-1",
  "17 Córdova|15 Cossio|4 Arias|30 Guzmán|20 Parodi|19 Lino|18 Rodríguez|32 Sánchez|13 Pérez|11 Herrera|50 Olivares",
);
add(
  "sba",
  "com",
  "Clausura vs. Comerciantes",
  "4-2-3-1",
  "61 Nolasco|29 Loyola|4 Alfani|26 Riojas|21 Huamán|47 Trauco|5 Illanes|14 Díaz|10 Alarcón|24 Mora|33 Davey",
);
add(
  "cus",
  "cus",
  "Clausura vs. ADT",
  "4-2-3-1",
  "28 Díaz|3 Lagos|2 Gamarra|8 Fuentes|21 Zevallos|88 Soto|55 Montaño|26 Silva|10 Colman|22 Colitto|9 Callejo",
);
add(
  "adt",
  "cus",
  "Clausura vs. Cusco",
  "4-2-3-1",
  "33 Solís|28 Soto|44 Benincasa|99 Pereyra|98 Ramos|16 Pérez|6 Ojeda|22 Rodríguez|7 Rojas|77 Lucumí|24 Peralta",
);
add(
  "moq",
  "moq",
  "Clausura vs. Grau",
  "4-2-3-1",
  "1 Grados|4 Perleche|3 Enciso|13 Lojas|22 Montenegro|25 Chipao|8 Mejía|17 Zapata|10 Chávez|7 Lastre|90 Collazos",
);
add(
  "gra",
  "moq",
  "Clausura vs. Moquegua",
  "4-2-3-1",
  "1 Álvarez|8 Vásquez|21 Correa|27 R. Tapia|3 I. Tapia|5 Guarderas|25 Alfaro|96 Benites|15 Lavandeira|10 De la Cruz|99 Fernández",
);
add(
  "utc",
  "utc",
  "Clausura vs. Los Chankas",
  "4-3-3",
  "1 Campos|13 Caro|6 Cavagna|3 Ganoza|17 Garro|88 Arce|16 Figuera|8 Dioses|11 Arroyo|19 Muñoz|22 Camacho",
);
add(
  "cha",
  "utc",
  "Clausura vs. UTC",
  "4-3-3",
  "1 Camacho|26 Gonzales|33 Pimienta|2 González|14 Guevara|17 Velarde|5 Palomino|30 Kaufman|20 M. Torres|11 Quintero|10 F. Torres",
);
add(
  "fcc",
  "fcc",
  "Clausura vs. Alianza Lima",
  "4-4-2",
  "3 Medina|26 Timaná|95 Vílchez|77 Lugo|65 Gutiérrez|17 Palacios|18 Orejuela|69 Correa|21 Vega|99 Cejas|20 Meza",
);
// No match numbers in the sources for the Liga 2 fixtures.
add(
  "man",
  "man",
  "Repechaje vs. ADA Jaén",
  "4-3-3",
  "Valladares|Montalva|Aparicio|Caballero|Salazar|Muñoz|Acosta|Chicoma|Fernández|M. Murillo|J. Murillo",
);
add(
  "usm",
  "usm",
  "Semifinal vs. Unión Comercio",
  "4-3-3",
  "Ynamine|Chumpitaz|Cuba|Gut|Reyes|V. Sánchez|Peña|Vargas|S. Sánchez|Affonso|López",
);
