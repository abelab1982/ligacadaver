import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Stats = {clicks:number; impressions:number; position:number|null};
type Line = Stats & {name:string};
type Month = Stats & {start:string; end:string; queries:Line[]; pages:Line[]};
const states = {indexed:"Indexada",discovered:"Descubierta, sin indexar",unknown:"Google aún no la reconoce",review:"Por revisar"};
export type SearchReport = {
  asOf:string; months:Month[]; from:string; until:string; keywords:Line[];
  sitemap:{urls:number; warnings:number; errors:number; read:string};
  inspections:{path:string;state:keyof typeof states}[];
};
const box="rounded-2xl bg-card border p-4 sm:p-5 min-w-0";
const fmt=(n:number)=>n.toLocaleString("es-PE");
const dec=(n:number)=>n.toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2});
const ctr=(m:Stats)=>m.impressions ? dec(100*m.clicks/m.impressions)+" %" : "—";
const pos=(m:Stats)=>m.position==null?"—":dec(m.position);
const date=(s:string)=>new Date(s.slice(0,10)+"T12:00:00Z").toLocaleDateString("es-PE",{dateStyle:"medium",timeZone:"UTC"});
const monthLabel=(s:string)=>new Date(s+"T12:00:00Z").toLocaleDateString("es-PE",{month:"short",year:"numeric",timeZone:"UTC"});
const prop="?resource_id=sc-domain%3Aliga1calc.pe";
const links=[["Rendimiento","performance/search-analytics"],["Indexación","index"],["Sitemaps","sitemaps"]];
function Results({rows,title}:{rows:Line[];title:string}){
  return <section className={box}>
    <h3 className="font-semibold mb-3">{title}</h3>
    <div className="overflow-x-auto">
      <table className="w-full text-right text-xs sm:text-sm tabular-nums">
        <thead className="text-muted-foreground"><tr>{["Nombre","Clics","Impr.","CTR","Pos."].map((v,i)=>
          <th key={v} scope="col" className={i?"pl-2 pb-2":"text-left pb-2"}>{v}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.name} className="border-t">
          <th scope="row" className="text-left py-3 font-medium min-w-20 [overflow-wrap:anywhere]">{r.name==="/"?"Portada":r.name}</th>
          {[fmt(r.clicks),fmt(r.impressions),ctr(r),pos(r)].map((value,i)=><td key={i} className="pl-2 whitespace-nowrap">{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
export function SearchConsole({data}:{data:SearchReport}){
  const [selected,setSelected]=useState("");
  const m=data.months.find(t=>t.start===selected)??data.months[data.months.length-1];
  const [tab,setTab]=useState("web");
  const {sitemap,inspections}=data;
  const indexed=inspections.filter(r=>r.state==="indexed").length;
  const clubs=inspections.filter(r=>r.path.startsWith("/2027/equipos/"));
  return <div className="space-y-4">
    <section className={box}>
      <h2 className="text-xl font-bold">Google Search Console</h2>
      <p className="mt-1 text-sm text-muted-foreground">Datos importados el {date(data.asOf)} · Consulta los informes de Google para ver las actualizaciones.</p>
      <div className="flex flex-wrap gap-x-5 mt-2">
        {links.map(([name,path])=><a key={path} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1 text-sm font-semibold py-2" href={"https://search.google.com/search-console/"+path+prop}>{name}<ArrowUpRight size={14}/></a>)}
      </div>
    </section>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Informes de Google">
      {[["web","Búsqueda web"],["queries","Perú"],["index","Indexación"]].map(([id,label])=>
        <button key={id} className={"text-sm rounded-lg border px-3 py-2 "+(tab===id?"bg-primary text-primary-foreground":"")} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}
    </div>
    {tab==="web"&&m&&<>
      <p className="text-sm text-muted-foreground">Todos los países · Del {date(m.start)} al {date(m.end)}</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[["Clics",fmt(m.clicks)],["Impresiones",fmt(m.impressions)],["CTR",ctr(m)],["Posición media",pos(m)]].map(([title,value])=>
          <div key={title} className={box}><p className="text-xs text-muted-foreground">{title}</p><p className="font-bold text-2xl mt-1 tabular-nums">{value}</p></div>)}
      </div>
      <section className={box}>
        <h3 className="font-semibold">Clics por mes</h3>
        <p className="text-xs text-muted-foreground mb-3">Elige un mes para ver sus consultas y páginas. Un mes parcial solo incluye los días disponibles.</p>
        {data.months.map(row=>{
          const partial=new Date(Date.parse(row.end+"T00:00:00Z")+86400000).getUTCDate()!==1;
          return <button key={row.start} onClick={()=>setSelected(row.start)} aria-pressed={row===m}
            className={"w-full flex items-center gap-3 text-sm py-3 text-left border-t "+(row===m?"font-bold text-primary":"")}>
            <span className="w-24 shrink-0 capitalize">{monthLabel(row.start)}{partial&&<span className="block text-xs normal-case">hasta el {Number(row.end.slice(-2))}</span>}</span>
            <span className="flex-1 rounded-full bg-muted"><span className={"block h-2 rounded-full "+(partial?"bg-amber-400":"bg-primary")} style={{width:(100*row.clicks/Math.max(1,...data.months.map(v=>v.clicks)))+"%"}}/></span>
            <span className="w-14 text-right tabular-nums">{fmt(row.clicks)}</span>
          </button>;
        })}
      </section>
      <Results title="Consultas con más clics" rows={m.queries}/>
      <Results title="Páginas con más clics" rows={m.pages}/>
      <p className="text-sm text-muted-foreground">El CTR indica qué porcentaje de impresiones generó clics. Una posición más cercana a 1 es mejor. Un mismo visitante puede hacer varios clics.</p>
    </>}
    {tab==="queries"&&<>
      <p className="text-sm text-muted-foreground">Perú · Todos los dispositivos · Del {date(data.from)} al {date(data.until)}. El guion indica que falta una posición para ese periodo.</p>
      <Results title="Consultas en seguimiento" rows={[...data.keywords].sort((a,b)=>b.clicks-a.clicks)}/>
    </>}
    {tab==="index"&&<>
      <section className={box+" space-y-2"}>
        <h3 className="font-bold">Mapa del sitio · {sitemap.urls} URL</h3>
        <p className="text-sm">Leído el {date(sitemap.read)} · {sitemap.errors} errores · {sitemap.warnings} advertencias</p>
        <p className="text-sm text-muted-foreground">Google indexó {indexed} de las {inspections.length} páginas inspeccionadas, incluidas {clubs.filter(c=>c.state==="indexed").length} de las {clubs.length} fichas. La muestra incluye una dirección anterior del campeonato 2026.</p>
      </section>
      <ul className={box}>{inspections.map(r=><li key={r.path} className="flex flex-wrap items-center justify-between py-3 gap-2 text-sm border-b last:border-0">
        <a href={r.path} className="underline [overflow-wrap:anywhere]">{r.path==="/"?"Portada":r.path}</a>
        <span className={r.state==="indexed"?"text-emerald-400":"text-muted-foreground"}>{states[r.state]}</span>
      </li>)}</ul>
    </>}
  </div>;
}
