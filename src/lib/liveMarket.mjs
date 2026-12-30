import { ownerOf } from "../../supabase/functions/x-radar/channels.mjs";
import { evaluateMoves } from "./marketRanking.mjs";
import { clubs, allMoves } from "../data/market2027.mjs";
import { posts } from "../data/xPosts2027.mjs";
import { cases, reviews, reporters } from "../data/marketReviews2027.mjs";

// Project the public allowlist on top of the last editorial version.
// No guesses about the other end of a transfer or about failed forecasts.
export function project(signals, seed = { clubs, posts, reviews }) {
  const teams = structuredClone(seed.clubs);
  const feed = structuredClone(seed.posts);
  const decisions = structuredClone(seed.reviews);
  const known = new Set(teams.flatMap(t=>[...t.altas,...t.bajas,...t.voceados].map(m=>m.player)));
  const valid = signals.filter(s=>s && typeof s.id==="string" && /^\d{1,19}$/.test(s.id) &&
    known.has(s.player) && s.club && ownerOf(s.handle)===s.club &&
    ["arrival","departure"].includes(s.kind) && Number.isFinite(Date.parse(s.date)) &&
    !feed.some(p=>p.id===s.id)).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  for (const s of valid) {
    const {id, player, club, handle, date} = s;
    const team = teams.find(t=>t.id===club);
    const incoming = s.kind==="arrival";
    const category = incoming ? "altas" : "bajas";
    const same = m=>m.player===player;
    if (!team || feed.some(p=>p.id===id) || team[incoming?"bajas":"altas"].some(same) ||
        valid.some(x=>same(x) && (x.club===club ? x.kind!==s.kind : incoming && x.kind==="arrival"))) continue;
    const decision = decisions.find(d=>same(d) && d.destination===club);
    if (incoming && (decision?.rejection || decision?.announcement ||
        teams.some(t=>t.id!==club && t.altas.some(same)))) continue;
    const movement = team[category].find(same);
    if (movement?.officialPost || movement?.kind==="Retiro") continue;
    const url="https://x.com/"+handle+"/status/"+id;
    const officialPost={label:"@"+handle,url};
    if (movement) Object.assign(movement,{announced:true,officialPost});
    else team[category].unshift({player,kind:incoming?"Alta":"Baja",from:"",to:"",announced:true,source:officialPost,officialPost});
    team.moves=team.altas;
    for (const t of teams) {
      t.voceados=t.voceados.filter(m=>!same(m) || (incoming ? m.outgoing : t!==team || !m.outgoing));
    }
    for(const p of feed) if(same(p) && p.clubs[club]==="voceados") p.clubs[club]=category;
    feed.unshift({id,player,handle,url,date,author:team.name,official:true,clubs:{[club]:category},
      context:team.name+(incoming?" anunció la incorporación de ":" confirmó la salida de ")+player+"."});
    if (incoming && decision) decision.announcement=id;
  }
  return {teams,feed,results:evaluateMoves(feed,decisions,reporters)};
}

let loading;
let revision=0;
const listeners=new Set();
export function subscribe(listener) {
  listeners.add(listener);
  loading ??= refresh();
  return ()=>{listeners.delete(listener)};
}
export const version=()=>revision;
async function refresh() {
  try {
    const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    const base=import.meta.env.VITE_SUPABASE_URL;
    if (!key || !base) return;
    const response=await fetch(base+"/rest/v1/rpc/liga_market_signals",{
      method:"POST",body:"{}",credentials:"omit",referrerPolicy:"no-referrer",
      headers:{apikey:key,"Content-Type":"application/json",...(key.startsWith("eyJ")?{Authorization:"Bearer "+key}:{})},
      signal:AbortSignal.timeout(8000)
    });
    if(!response.ok) return;
    const data=await response.json();
    if(!Array.isArray(data) || !data.length) return;
    const {teams,feed,results}=project(data);
    if (feed.length===posts.length) return;
    clubs.splice(0,clubs.length,...teams);
    allMoves.splice(0,allMoves.length,...teams.flatMap(t=>t.altas));
    posts.splice(0,posts.length,...feed);
    cases.splice(0,cases.length,...results);
    revision++;
    listeners.forEach(fn=>fn());
  } catch { /* The editorial version stays available offline. */ }
}
