// Keep this manifest synchronized with the editorial directory (tested in CI).
// Version the key if a saved search changes. Never reuse its pagination token.
const groups = {
  peru1: ["Gustavo_p4","gersoncuba2603","Universitario","kevin23pacheco","CHELONETA10",
    "theatharis","Gonza1583","ClubALoficial","MacedoJeronimo","DiegoSotomayor7"],
  peru2: ["calobeto11","HEstremadoyro","MelgarOficial","Denilson_Jarde","JeanMartinD","ClubSCristal",
    "Gusadro","Ciencianista","Club_Cienciano","PortalRosado","sportboys","RodrigoRoblesB3"],
  regional1: ["CLMerlo","AndresCaba04","olsendeportes","RPPDeportes"],
};
export const accounts = Object.values(groups).flat();
const filter = "(fichaje OR fichajes OR refuerzo OR refuerzos OR préstamo OR cedido OR acuerdo OR negocia OR oferta OR firmó OR firmará OR jugará OR llega OR renovación OR renovó OR salida OR vuelve OR bienvenido OR despedida OR contrato OR incorporación)";
const region = " (Perú OR Liga1 OR Universitario OR Alianza OR Melgar OR Cristal OR Cienciano OR Boys OR Callao OR Matute)";
export const searches = Object.entries(groups).map(([key,handles]) => ({
  key, query: "(" + handles.map(h => "from:" + h).join(" OR ") + ") " + filter +
    (key === "regional1" ? region : "") + " -is:retweet -is:reply",
}));

const iso = ms => new Date(ms).toISOString().slice(0,19) + "Z";
export function plan({now, cursors, reserved}) {
  const end = Date.parse(now) - 60000;
  if (!Number.isInteger(reserved) || reserved < 10 || reserved > 60 || !Number.isFinite(end))
    throw new Error("invalid_reservation");
  const jobs = [];
  // Requests only use public Post reads. No user or media expansions.
  for (const {key,query} of searches) {
    if (reserved < 10) break;
    const size = Math.min(20, reserved);
    const previous = cursors[key];
    const start = previous?.start ?? iso(end - 12*60*60000);
    const until = previous?.end ?? iso(end);
    if (Date.parse(start) < end - 6.99*86400000) throw new Error("expired_window");
    if (!(Date.parse(start) < Date.parse(until)) || query.length > 512) throw new Error("invalid_window");
    const url = new URL("https://api.x.com/2/tweets/search/recent");
    url.search = new URLSearchParams({query, max_results:String(size), start_time:start, end_time:until,
      "tweet.fields":"created_at", sort_order:"recency"}).toString();
    if (previous?.token) url.searchParams.set("next_token", previous.token);
    jobs.push({key,start,end:until,size,url});
    reserved -= size;
  }
  return jobs;
}

export async function collect(lease, token, request = fetch) {
  if (!token) throw new Error("missing_token");
  const cursors = {...lease.cursors};
  const candidates = [];
  let reads = 0;
  for (const job of plan(lease)) {
    const response = await request(job.url, {
      headers: {Authorization:"Bearer " + token}, redirect:"error", signal:AbortSignal.timeout(9000),
    });
    if (!response.ok) throw new Error("x_" + response.status);
    const {data = [], meta, errors} = await response.json();
    if (errors?.length || !Array.isArray(data) || data.length !== meta?.result_count || data.length > job.size)
      throw new Error("unexpected_response");
    for (const item of data) {
      if (!/^[0-9]{1,19}$/.test(item.id) || typeof item.id !== "string" || !Number.isFinite(Date.parse(item.created_at)))
        throw new Error("invalid_post");
      // Never persist raw text, media or API responses. Reviewers open the original on X.
      candidates.push({id:item.id, posted_at:item.created_at});
    }
    reads += data.length;
    if (meta.next_token && meta.next_token === cursors[job.key]?.token) throw new Error("stalled_page");
    cursors[job.key] = meta.next_token
      ? {start:job.start,end:job.end,token:meta.next_token}
      : {start:job.end};
  }
  return {reads, cursors, candidates};
}
