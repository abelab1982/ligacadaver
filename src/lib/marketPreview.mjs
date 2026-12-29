import {clubs as catalog} from "../data/market2027.mjs";
import {posts as archive,allSources} from "../data/xPosts2027.mjs";
import {reviews,reporters} from "../data/marketReviews2027.mjs";
import {evaluateMoves,ranking} from "./marketRanking.mjs";
import {official,clean} from "../../supabase/functions/x-radar/review.mjs";

const descriptions={arrival:"Alta anunciada",departure:"Baja anunciada",denial:"Desmentido del club",
  forecast:"Destino reportado",negotiation:"Negociación"};
const authors=new Map(allSources.map(a=>[a.handle,a.name]));
const accepted=new Set(["arrival","departure","denial"]);
const dated = item=>Date.parse(item.date);
const actual=(p,name)=>clean(p.player)===clean(name);
const indexKey=(c,p)=>c+"|"+clean(p);

// Pure projection shared by the private review UI and tests. Never changes the seed.
export function preview(items, seed=catalog){
  const clubs=seed.map(c=>({...c,altas:[...c.altas],bajas:[...c.bajas],voceados:[...c.voceados]}));
  const byClub=new Map(clubs.map(c=>[c.id,c]));
  const posts=[...archive], seen=new Set(posts.map(p=>p.id));
  const evidence=new Map(reviews.map(r=>[indexKey(r.destination,r.player),{...r,reports:[...r.reports]}]));
  const buckets=new Map(), conflicts=[], changes=[], repeated=[];
  for(const item of items){
    if(item.state==="discarded")continue;
    if(seen.has(item.id)){repeated.push(item.id);continue}
    const a=item.analysis;
    if(a?.origins?.length || a?.relay){repeated.push(item.id);continue}
    if(!a || !Object.hasOwn(descriptions,a.kind)||!byClub.has(a.club)||!a.player||
       !/^\d{1,19}$/.test(item.id)||!Number.isFinite(Date.parse(item.posted_at)))continue;
    if(item.state==="accepted"&&(a.player!==item.player||a.club!==item.club))continue;
    const authority=accepted.has(a.kind);
    if(authority?official[a.club]!==a.handle:!reporters.has(a.handle))continue;
    const key=indexKey(a.club,a.player);
    const event={...a,id:item.id,date:item.posted_at,official:authority,url:"https://x.com/"+a.handle+"/status/"+item.id};
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(event);
    seen.add(item.id);
  }
  const destinations=new Map();
  function register(player,club){
    const key=clean(player);
    if(!destinations.has(key))destinations.set(key,new Set());
    destinations.get(key).add(club);
  }
  for(const c of clubs)for(const m of c.altas)if(m.announced)register(m.player,c.id);
  for(const list of buckets.values())for(const e of list)if(e.kind==="arrival")register(e.player,e.club);
  for(const [key,list] of buckets){
    list.sort((a,b)=>dated(a)-dated(b));
    const {club,player}=list[0], c=byClub.get(club);
    const statements=list.filter(p=>p.official);
    const outcome=statements[0], fromReport=list.filter(p=>p.kind==="forecast");
    const old=evidence.get(key);
    if((old && old.player!==player) || (outcome?.kind==="arrival" && destinations.get(clean(player)).size>1)){
      conflicts.push({player,club:c.name,reason:"Verificar identidad o destino"});continue;
    }
    const hasEntry=c.altas.some(m=>actual(m,player)&&m.announced);
    const hasExit=c.bajas.some(m=>actual(m,player)&&m.announced);
    if(new Set(statements.map(p=>p.kind)).size>1 ||
      (outcome&&((hasEntry&&outcome.kind!=="arrival")||(hasExit&&outcome.kind==="arrival"))) ||
      (outcome?.kind==="denial"&&old?.announcement) || (outcome?.kind==="arrival"&&old?.rejection)){
      conflicts.push({player,club:c.name,reason:"Evidencia contradictoria"});continue;
    }
    const chosen=outcome||list.at(-1);
    const distinct=new Set(list.map(e=>e.handle.toLowerCase()));
    const timeline=list.map(({kind,url,date,handle})=>({status:descriptions[kind],url,date,handle}));
    const destinationsForPlayer = destinations.get(clean(player));
    if(!outcome && destinationsForPlayer?.size && !destinationsForPlayer.has(club) && !hasExit){
      conflicts.push({player,club:c.name,reason:"Hay un anuncio para otro destino"});continue;
    }
    const category=chosen.kind==="arrival"?"altas":chosen.kind==="departure"?"bajas":"voceados";
    if(!outcome&&(hasEntry||hasExit||old?.announcement||old?.rejection))continue;
    if(outcome&&((hasEntry&&outcome.kind==="arrival")||(hasExit&&outcome.kind==="departure"))){
      repeated.push(...list.map(p=>p.id));
    } else {
      const move={player,source:{label:"@"+chosen.handle,url:chosen.url},announced:!!outcome};
      if(chosen.kind!=="departure")c.voceados=c.voceados.filter(m=>!actual(m,player)||m.outgoing);
      else c.voceados=c.voceados.filter(m=>!actual(m,player)||!m.outgoing);
      if(chosen.kind==="arrival"||chosen.kind==="departure"){
        const found=c[category].find(m=>actual(m,player));
        c[category]=[{kind:category==="altas"?"Alta":"Baja",...found,...move},...c[category].filter(m=>!actual(m,player))];
      }else if(!outcome){
        c.voceados.unshift({...move,outgoing:false,stage:descriptions[chosen.kind],note:"Pendiente de confirmación del club."});
      }
      changes.push({player,club:c.name,status:descriptions[chosen.kind],url:chosen.url,signals:list.length,sources:distinct.size,timeline});
    }
    for(const p of list){
      posts.push({id:p.id,player,author:authors.get(p.handle)||c.name,handle:p.handle,official:p.official,date:p.date,
        clubs:{[club]:p.kind==="departure"?"bajas":p.kind==="arrival"?"altas":"voceados"},
        context:descriptions[p.kind]+" · "+c.name,url:p.url});
    }
    const forecasts=fromReport.filter(p=>!outcome||dated(p)<dated(outcome)).map(p=>p.id);
    if(!old&&!forecasts.length)continue;
    const review=old||{player,destination:club,reports:[]};
    review.reports.push(...forecasts);
    if(outcome?.kind==="arrival"&&!review.announcement)review.announcement=outcome.id;
    if(outcome?.kind==="denial"&&!review.rejection)
      review.rejection={url:outcome.url,date:outcome.date,reason:"Desmentido explícito del destino"};
    evidence.set(key,review);
  }
  const cases=evaluateMoves(posts,[...evidence.values()],reporters);
  return {clubs,posts,cases,rows:ranking(cases),changes,conflicts,repeated};
}
