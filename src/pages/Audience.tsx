import { useCallback, useEffect, useState } from "react";
import { SearchConsole, type SearchReport } from "@/components/SearchConsole";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, RefreshCw } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { clubs } from "@/data/market2027.mjs";
import { summarize } from "@/lib/audience.mjs";

type Row={ago:number;metric:string;segment:string;n:number};
type Report={today:string;rows:Row[];google?:SearchReport};
const labels:Record<string,string>={
  direct:"Directo o sin referencia",other:"Otras referencias",google:"Google",search:"Otros buscadores",
  whatsapp:"WhatsApp",shared:"Enlace compartido",x:"X",paid:"Publicidad",internal:"Interno",
  instagram:"Instagram",facebook:"Facebook",tiktok:"TikTok",
  market:"Mercado",radar:"Radar de X",sources:"Fuentes",ranking:"Ranking",club:"Fichas de clubes",
  archive:"Histórico 2026",board:"Pizarra",scorers:"Goleadores",blog:"Blog",
  altas:"Altas",bajas:"Bajas",voceados:"Voceados",
  ...Object.fromEntries(clubs.map(c=>[c.id,c.name]))
};
const fmt=(n:number)=>n.toLocaleString("es-PE");
const card="rounded-2xl border bg-card p-4 sm:p-5";
function Bars({title,data={},secondary}:{title:string;data?:Record<string,number>;secondary?:Record<string,number>}){
  const rows=Object.entries(data).sort((a,b)=>b[1]-a[1]);
  return <section className={card}>
    <h2 className="font-bold mb-3">{title}</h2>
    {secondary&&<p className="text-xs text-muted-foreground mb-2">Entradas · Con interacción</p>}
    {!rows.length&&<p className="text-sm text-muted-foreground">Sin actividad registrada</p>}
    {rows.map(([id,n])=><div key={id} className="mt-3">
      <div className="flex justify-between gap-2 text-sm"><span>{labels[id]||id}</span>
        <strong className="tabular-nums">{fmt(n)}{secondary&&" · "+fmt(secondary[id]||0)}</strong></div>
      <div className="h-1.5 mt-1 bg-muted rounded-full"><div className="h-full bg-primary rounded-full" style={{width:(100*n/rows[0][1])+"%"}}/></div>
    </div>)}
  </section>;
}
function Metrics({report,days}:{report:Report;days:number}){
  const {groups,total}=summarize(report.rows,days);
  const actions=[
    ["news_open","Aperturas de novedades"],["squad_open","Consultas del plantel provisional"],
    ["board_share","Onces compartidos"],["board_download","Descargas de onces solicitadas"],
    ["share_whatsapp","Clics en WhatsApp"],["share_copy","Enlaces copiados"],["share_native","Acciones de compartir completadas"],
    ["search_match","Búsquedas con resultados"],["search_empty","Búsquedas sin resultados"],
    ["announced","Filtro de anuncios activado"],["source_open","Clics en fuentes"],["post_open","Mensajes de X solicitados"]
  ];
  const interactions=actions.reduce((sum,[id])=>sum+total(id),0)+total("save_club")+total("tab");
  const daily=Array.from({length:days},(_,i)=>report.rows.filter(r=>r.metric==="entry"&&r.ago===days-1-i).reduce((s,r)=>s+r.n,0));
  const date=(ago:number)=>new Date(Date.parse(report.today+"T12:00:00Z")-ago*86400000).toLocaleDateString("es-PE",{day:"numeric",month:"short",timeZone:"UTC"});
  return <>
    <p className="text-sm text-muted-foreground">{date(days-1)} – {date(0)} · Lima · Hoy es parcial</p>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[["Entradas","entry"],["Vistas","view"],["Con interacción","engaged"],["Desde enlaces compartidos","share_entry"]].map(([title,id])=>
        <div className={card} key={id}><p className="text-2xl md:text-3xl font-bold tabular-nums">{fmt(total(id))}</p>
        <p className="text-xs text-muted-foreground mt-1">{title}</p></div>)}
    </div>
    {!report.rows.length&&<p role="status" className="text-sm">La medición empieza con las primeras visitas públicas. Los datos anteriores no están incluidos.</p>}
    <section className={card}>
      <h2 className="font-bold mb-3">Mi equipo y retorno</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Con equipo guardado",total("daily_browser")?(100*total("daily_favorite")/total("daily_browser")).toFixed(1)+"%":"—"],
          ["Regresos entre 24 y 48 h",fmt(total("return1"))],
          ["Regresos entre 7 y 8 días",fmt(total("return7"))],
          ["Acciones por entrada",total("entry")?(interactions/total("entry")).toFixed(2):"—"],
        ].map(([label,value])=><div key={label}><b className="text-xl">{value}</b><p className="text-xs text-muted-foreground">{label}</p></div>)}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">El porcentaje usa la suma de navegadores activos por día en Lima. Cada navegador cuenta una vez por día si tuvo equipo guardado. Los regresos se cuentan una vez por intervalo desde la primera visita medida en ese navegador. Borrar los datos locales reinicia el conteo.</p>
    </section>
    <section className={card}>
      <h2 className="font-bold">Entradas por día</h2>
      <div className="flex gap-1 h-28 mt-3 items-end">
        {daily.map((n,i)=><div className="flex-1 min-w-0 bg-primary rounded-t-sm" style={{height:n?Math.max(3,n*100/Math.max(...daily,1))+"%":"1px"}}
          key={i} title={date(days-1-i)+" · "+fmt(n)}><span className="sr-only">{date(days-1-i)} · {n}</span></div>)}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>{date(days-1)}</span><span>Máximo diario · {fmt(Math.max(...daily))}</span><span>Hoy</span></div>
    </section>
    <div className="grid sm:grid-cols-2 gap-4">
      <Bars title="Cómo llegan" data={groups.entry} secondary={groups.engaged||{}}/>
      <Bars title="Vistas por sección" data={groups.view}/>
      <Bars title="Fichas más vistas" data={groups.club_view}/>
      <section className={card}><h2 className="font-bold mb-3">Acciones</h2>
        {actions.map(([id,title])=><p key={id} className="text-sm flex justify-between gap-3 border-t py-2"><span>{title}</span><b>{fmt(total(id))}</b></p>)}
      </section>
      <Bars title="Equipos guardados" data={groups.save_club}/>
      <Bars title="Entradas por enlace compartido" data={groups.share_entry}/>
      <Bars title="Cambios de pestaña" data={groups.tab}/>
      <Bars title="Clics en WhatsApp por destino" data={groups.share_whatsapp}/>
    </div>
    <section className={card+" space-y-2 text-sm text-muted-foreground"}>
      <h2 className="font-bold text-foreground">Cómo leer los datos</h2>
      <p>Una entrada es una carga del sitio, incluidas las recargas. Hay interacción si se visita otra página o se usa una de las acciones medidas. Las vistas incluyen la navegación interna. Para visitantes únicos, consulta Vercel.</p>
      <p>El canal se estima según el enlace de campaña y la referencia de entrada. WhatsApp mide clics, no entregas. Las entradas compartidas requieren la etiqueta del enlace. Los bloqueadores y los bots pueden afectar los totales.</p>
    </section>
  </>;
}

export default function Audience(){
  const {user,isAdmin,loading}=useAuth();
  const [params]=useSearchParams();
  const google=params.get("vista")==="google";
  const [report,setReport]=useState<Report>();
  const [days,setDays]=useState(7);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const refresh=useCallback(async()=>{
    setBusy(true);setError(false);
    try{
      const {data,error}=await supabase.rpc("liga_audience" as never);
      if(error||!data)throw Error();
      setReport(data as Report);
    }catch{setError(true)}finally{setBusy(false)}
  },[]);
  useEffect(()=>{if(user&&isAdmin)void refresh()},[user,isAdmin,refresh]);
  return <div className="h-full bg-background overflow-y-auto">
    <Seo title="Audiencia | Liga 1 Calc" description="Panel de tráfico" path="/admin/audiencia" noindex/>
    <main className="max-w-5xl mx-auto p-4 sm:p-7 space-y-5 pb-16">
      <Link to="/admin" className="inline-flex gap-2 items-center text-sm"><ArrowLeft size={16}/> Administración</Link>
      <h1 className="text-3xl font-extrabold">Audiencia</h1>
      {loading?<p>Cargando…</p>:!user?<Link to="/login">Iniciar sesión</Link>:!isAdmin?<p>Se requiere acceso de administrador.</p>:<>
        <nav className="flex gap-5 border-b text-sm font-bold" aria-label="Audiencia">
          {[["Sitio","/admin/audiencia"],["Google Search Console","/admin/audiencia?vista=google"]].map(([label,to],i)=>
            <Link to={to} key={to} aria-current={google===Boolean(i)?"page":undefined}
              className={"pb-3 "+(google===Boolean(i)?"text-primary border-b-2 border-primary":"text-muted-foreground")}>{label}</Link>)}
        </nav>
        {!google&&<div className="flex flex-wrap items-center gap-2 text-sm">
          {[1,7,28].map(n=><button key={n} aria-pressed={days===n} className={"border px-3 py-2 rounded-lg "+(days===n?"bg-primary text-primary-foreground":"")} onClick={()=>setDays(n)}>{n===1?"Hoy":n+" días"}</button>)}
          <button onClick={refresh} disabled={busy} className="p-2 border rounded-lg" aria-label="Actualizar"><RefreshCw size={18} className={busy?"animate-spin":""}/></button>
          <a className="text-primary inline-flex items-center gap-1 sm:ml-auto py-2" href="https://vercel.com/abels-projects-0b02acf2/ligacadaver/analytics" target="_blank" rel="noreferrer">Visitantes en Vercel <ArrowUpRight size={16}/></a>
        </div>}
        {error&&<p role="alert">No se pudo actualizar el informe. Vuelve a intentarlo.</p>}
        {busy&&!report&&<p role="status">Cargando datos…</p>}
        {report&&(google?(report.google?<SearchConsole data={report.google}/>:<p>Sin informes de Google disponibles.</p>):<Metrics report={report} days={days}/>)}
      </>}
    </main>
  </div>;
}
