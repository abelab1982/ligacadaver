import { extra, inspect, advise } from "./review.mjs";
// Keep this manifest synchronized with the editorial directory (tested in CI).
// Version the key if a saved search changes. Never reuse its pagination token.
const groups = {
  peru1: ["Gustavo_p4","gersoncuba2603","Universitario","kevin23pacheco","CHELONETA10",
    "theatharis","Gonza1583","ClubALoficial","MacedoJeronimo","DiegoSotomayor7"],
  peru2: ["calobeto11","HEstremadoyro","MelgarOficial","Denilson_Jarde","JeanMartinD","ClubSCristal",
    "Gusadro","Ciencianista","Club_Cienciano","PortalRosado","sportboys","RodrigoRoblesB3"],
  regional1: ["CLMerlo","AndresCaba04","olsendeportes","RPPDeportes"],
  clubs1: Object.values(extra),
};
export const accounts = Object.values(groups).flat();
const filter = "(fichaje OR fichajes OR refuerzo OR refuerzos OR préstamo OR cedido OR acuerdo OR negocia OR oferta OR firmó OR firmará OR jugará OR llega OR renovación OR renovó OR salida OR vuelve OR bienvenido OR despedida OR contrato OR incorporación)";
const region = " (Perú OR Liga1 OR Universitario OR Alianza OR Melgar OR Cristal OR Cienciano OR Boys OR Callao OR Matute)";
export const searches = Object.entries(groups).map(([key,handles]) => ({
  key, query: "(" + handles.map(h => "from:" + h).join(" OR ") + ") " + (key==="clubs1"?filter.replace(" OR oferta",""):filter) +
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
    const size = Math.min(15, reserved);
    const previous = cursors[key];
    const start = previous?.start ?? iso(end - 12*60*60000);
    const until = previous?.end ?? iso(end);
    if (Date.parse(start) < end - 6.99*86400000) throw new Error("expired_window");
    if (!(Date.parse(start) < Date.parse(until)) || query.length > 512) throw new Error("invalid_window");
    const url = new URL("https://api.x.com/2/tweets/search/recent");
    url.search = new URLSearchParams({query, max_results:String(size), start_time:start, end_time:until,
      "tweet.fields":"created_at,author_id,referenced_tweets", sort_order:"recency"}).toString();
    if (previous?.token) url.searchParams.set("next_token", previous.token);
    jobs.push({key,start,end:until,size,url});
    reserved -= size;
  }
  return jobs;
}

export async function collect(lease, token, request = fetch, aiKey = "") {
  if (!token) throw new Error("missing_token");
  const cursors = {...lease.cursors};
  const candidates = [];
  let reads = 0;
  const raw = new Map();
  const backfill=lease.recheck?.slice(0,lease.reserved) || [];
  const jobs=backfill.length?[]:plan(lease);
  const warn=[];
  if (backfill.length) {
    const url = new URL("https://api.x.com/2/tweets");
    url.search=new URLSearchParams({ids:backfill.join(","),"tweet.fields":"created_at,author_id,referenced_tweets"}).toString();
    jobs.push({key:"backfill",url,size:backfill.length});
  }
  for (const job of jobs) {
    const response = await request(job.url, {
      headers: {Authorization:"Bearer " + token}, redirect:"error", signal:AbortSignal.timeout(9000),
    });
    if (job.key==="clubs1" && response.status===400){
      warn.push("revisar_fuentes");
      continue;
    }
    if (!response.ok) throw new Error("x_" + response.status);
    const {data = [], meta, errors} = await response.json();
    if (errors?.length && job.key==="clubs1") warn.push("revisar_fuentes");
    if ((errors?.length && !["clubs1","backfill"].includes(job.key)) || !Array.isArray(data) ||
        (job.key!=="backfill" && data.length !== meta?.result_count) || data.length > job.size)
      throw new Error("unexpected_response");
    for (const item of data) {
      if (!/^[0-9]{1,19}$/.test(item.id) || typeof item.id !== "string" || !Number.isFinite(Date.parse(item.created_at)))
        throw new Error("invalid_post");
      // Never persist raw text, media or API responses. Reviewers open the original on X.
      if(backfill.length && !backfill.includes(item.id)) throw new Error("invalid_post");
      raw.set(item.id,item);
      candidates.push({id:item.id, posted_at:item.created_at});
    }
    reads += data.length;
    if(backfill.length) continue;
    if (meta.next_token && meta.next_token === cursors[job.key]?.token) throw new Error("stalled_page");
    cursors[job.key] = meta.next_token
      ? {start:job.start,end:job.end,token:meta.next_token}
      : {start:job.end};
  }
  if (!lease.roster) return {reads,cursors,candidates};
  // An uncached User read costs two Post units. Never request more than the remaining reservation.
  const known = {...lease.authors};
  const ids=[...new Set([...raw.values()].map(p=>p.author_id).filter(id=>/^[0-9]{1,20}$/.test(id)&&!known[id]))]
    .slice(0,Math.floor((lease.reserved-reads)/2));
  const authors={};
  let userReads=0;
  if(ids.length){
    const url=new URL("https://api.x.com/2/users");
    url.searchParams.set("ids",ids.join(","));
    try{
      const res=await request(url,{headers:{Authorization:"Bearer "+token},redirect:"error",signal:AbortSignal.timeout(6500)});
      if(!res.ok)throw new Error("lookup");
      const {data}=await res.json();
      if(!Array.isArray(data)||data.length>ids.length)throw new Error("lookup");
      userReads=data.length;
      for(const u of data){
        const handle=accounts.find(h=>h.toLowerCase()===u.username?.toLowerCase());
        if(handle&&ids.includes(u.id)&&!Object.values(known).includes(handle))known[u.id]=authors[u.id]=handle;
      }
    }catch{userReads=ids.length;warn.push("autor_sin_verificar")}
  }
  let calls=0;
  const suggestions=[];
  if([...raw.values()].some(p=>!known[p.author_id]) && !warn.includes("autor_sin_verificar"))warn.push("autor_sin_verificar");
  for(const c of candidates){
    const post=raw.get(c.id);
    const a=c.analysis=inspect(post,known[post.author_id],lease.roster,lease.reporters);
    if(aiKey && a.kind==="hold" && a.handle && ["sin_identidad","sin_afirmacion","anuncio_incompleto"].includes(a.reason)
      && post.text && calls<lease.aiSlots){
      calls++;
      suggestions.push(advise(post.text,aiKey,request,code=>{
        if(!warn.includes(code))warn.push(code);
      }).then(v=>{if(v)a.hint=v;}));
    }
  }
  await Promise.all(suggestions);
  return {reads,userReads,cursors,candidates,authors,calls,warn,checked:backfill};
}
