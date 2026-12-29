// Shared by the collector, private review, public club pages and prerender.
// A monitored handle is not necessarily an authorized source.
export const extra = {
  gar:"CD_Garcilaso", cus:"CuscoFC_2009", adt:"ADTarma1929", gra:"Grau_Oficial",
  aas:"alianzasullana_", usm:"Club_USMP", man:"camannucci", shu:"clubshuancayo",
  cha:"clubchankascyc", moq:"cdmoquegua", jpi:"clubjuanpablo2", com:"cu_cutervo"
};
export const official = Object.freeze({
  uni:"Universitario", ali:"ClubALoficial", mel:"MelgarOficial", cri:"ClubSCristal",
  cie:"Club_Cienciano", sba:"sportboys",
  ...Object.fromEntries(Object.entries(extra).filter(([id]) =>
    ["gar","cus","adt","gra","aas","usm","man","shu","com"].includes(id)))
});

export function ownerOf(handle) {
  if (typeof handle !== "string" || !/^[a-z0-9_]{1,15}$/i.test(handle)) return undefined;
  return Object.keys(official).find(id => official[id].toLowerCase() === handle.toLowerCase());
}
