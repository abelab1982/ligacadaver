import { clubs, marketPath } from "../data/market2027.mjs";
import { findRoute } from "../data/seoRoutes.mjs";

export const radarPath = (view) => "/2027/radar" + (["fuentes","ranking"].includes(view) ? "/"+view : "");
const radarPages = {"/2027/radar":"radar","/2027/radar/fuentes":"sources","/2027/radar/ranking":"ranking"};
const sections = {"/":"market","/goleadores":"scorers","/pizarra":"board","/blog":"blog",...radarPages};
export function pageFor(path, search="") {
  const params = new URLSearchParams(search);
  if(path==="/"&&params.has("tabla"))return null;
  if(path==="/2027")path="/";
  if(path==="/"&&params.get("ver")==="x")path=radarPath(params.get("vista"));
  const club = clubs.find(c=>marketPath(c)===path);
  const archive = /^\/(equipos|apertura|clausura)\//.test(path) ? "/historico/2026"+path : path;
  const section=club?"club":Object.hasOwn(sections,path)?sections[path]:
    archive.startsWith("/historico/2026")&&findRoute(archive)?"archive":
    /^\/blog\/[a-z0-9-]+$/.test(path)?"blog":null;
  if(!section)return null;
  return {path:archive,section,club:club?.id};
}

export function channel(params,referrer) {
  if(params.has("gclid")||/^(cpc|paid|ppc|paid_social)$/i.test(params.get("utm_medium")||""))return "paid";
  let host="";
  try {host=new URL(referrer).hostname}catch{}
  if(/(^|\.)liga1calc\.pe$/.test(host))return "internal";
  const source=params.get("utm_source")?.toLowerCase();
  if(["google","whatsapp","x","instagram","facebook","tiktok","shared"].includes(source))return source;
  if(/(^|\.)google\.(com|com.pe|pe)$/.test(host))return "google";
  if(/(^|\.)(bing.com|duckduckgo.com|search.yahoo.com)$/.test(host))return "search";
  if(/(^|\.)(x.com|t.co|twitter.com)$/.test(host))return "x";
  for(const name of ["whatsapp","instagram","facebook","tiktok"])if(host===name+".com"||host.endsWith("."+name+".com"))return name;
  return host||source?"other":"direct";
}

export function shareUrl(path,section,announced,method){
  const u=new URL(path,"https://www.liga1calc.pe");
  if(["altas","bajas","voceados"].includes(section))u.searchParams.set("ver",section);
  if(announced)u.searchParams.set("anuncios","1");
  u.searchParams.set("utm_source",method==="whatsapp"?"whatsapp":"shared");
  u.searchParams.set("utm_medium","social");
  u.searchParams.set("utm_campaign","mercado_2027");
  u.searchParams.set("utm_content",method);
  return u.href;
}

// Only the first public route in a document is an entry. No persistent visitor ID.
export function createMeter(send){
  let current=null,source,engaged=false;
  function engage(){
    if(!engaged&&source){engaged=true;send("engaged",source)}
  }
  return {
    visit(path,search,referrer){
      const page=pageFor(path,search);
      if(!page){current=null;return null}
      if(page.path===current?.path)return null;
      const params=new URLSearchParams(search);
      if(!source){
        source=channel(params,referrer);
        send("entry",source);
        if(["shared","whatsapp"].includes(source)&&params.get("utm_campaign")==="mercado_2027"&&
          (page.club||["market","radar","sources","ranking"].includes(page.section)))send("share_entry",page.club||page.section);
      }else if(current)engage();
      current=page;
      send("view",page.section);
      if(page.club)send("club_view",page.club);
      return page;
    },
    action(metric,bucket="all"){
      if(!current)return;
      send(metric,bucket);
      engage();
    }
  };
}

export function summarize(rows,days){
  const groups={};
  for(const {ago,metric,segment,n} of rows){
    if(ago<0||ago>=days)continue;
    const group=groups[metric]??={};
    group[segment]=(group[segment]||0)+n;
  }
  const total=metric=>Object.values(groups[metric]||{}).reduce((n,v)=>n+v,0);
  return {groups,total};
}
