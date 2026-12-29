import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { clubs } from "@/data/market2027.mjs";
import { posts } from "@/data/xPosts2027.mjs";

type Lead = {
  id:string; club:string; player:string; occurred_on:string; stage:string; source_url:string;
  post_id?:string; thread_url?:string; captured:boolean; handle?:string;
};
const steps:Record<string,string> = {offered:"Ofrecimiento",interest:"Interés",talks:"Negociación",
  agreement:"Acuerdo reportado",change:"Cambio de rumbo",denial:"Desmentido",announcement:"Anuncio por verificar"};
const alerts:Record<string,string> = {saved:"Referencia guardada para revisión.",duplicate:"Esa fuente ya está registrada para este jugador y club.",archived:"Referencia archivada."};
const field="rounded-lg bg-muted border text-sm p-2 w-full min-w-0";
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Lima"}).format(new Date());

type Signal={id:string; posted_at:string; analysis?:{reason:string; player?:string; club?:string; origins?:string[]}};
export function RadarTrail({signals}:{signals:Signal[]}){
  const flagged=signals.filter(s=>s.analysis?.reason==="cambio_negociacion" || s.analysis?.origins?.length);
  const [entries,setEntries]=useState<Lead[]>([]);
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const [filter,setFilter]=useState("");
  async function run(payload:Record<string,string>|null=null){
    setBusy(true);
    try {
      const {data,error}=await supabase.rpc("x_radar_trail" as never,{payload} as never);
      if(error || !data)throw new Error("Invalid response");
      const result=data as {status:string;entries:Lead[]};
      setEntries(result.entries);
      setStatus(alerts[result.status]||"");
      return result.status==="saved";
    }catch{setStatus("No se pudo completar la operación. Revisa la fecha y los enlaces e inténtalo de nuevo.");return false;}
    finally{setBusy(false)}
  }
  useEffect(()=>{void run()},[]);
  const matching=entries.filter(e=>!filter || e.player.toLowerCase().includes(filter.trim().toLowerCase()));
  return <details className="rounded-xl bg-card border mt-4 p-4 text-sm">
    <summary className="font-bold cursor-pointer text-base">Seguimiento de rumores · {entries.length} referencias</summary>
    <p className="my-3">Abre el rumor, revisa a quién cita y registra la publicación original. El hilo queda como referencia privada. Solo una revisión editorial puede cambiar el ranking o la web.</p>
    <a href="https://www.transfermarkt.pe/liga-1-apertura/geruechte/wettbewerb/TDeA" target="_blank" rel="noopener noreferrer" className="underline text-primary">Consultar rumores en Transfermarkt ↗</a>
    {flagged.length>0 && <div className="mt-3 rounded-lg bg-muted p-3 space-y-2">
      <h3 className="font-semibold">Citas y cambios recientes detectados en X</h3>
      {flagged.map(s=><div key={s.id} className="border-t pt-2">
        <a href={"https://x.com/i/status/"+s.id} className="underline" target="_blank" rel="noopener noreferrer">{new Date(s.posted_at).toLocaleDateString("es-PE",{timeZone:"America/Lima"})} · {s.analysis?.player || "Reporte con cita"} {clubs.find(c=>c.id===s.analysis?.club)?.name} ↗</a>
        {s.analysis?.origins?.map(id=><a key={id} className="block text-primary" target="_blank" rel="noopener noreferrer" href={"https://x.com/i/status/"+id}>Publicación citada {id} ↗</a>)}
        {s.analysis?.reason==="cambio_negociacion" && <p>Posible cambio o desmentido por verificar</p>}
      </div>)}
    </div>}
    <form className="grid gap-3 mt-4 sm:grid-cols-2" onSubmit={async e=>{
      e.preventDefault();
      const form=e.currentTarget;
      const input=Object.fromEntries(new FormData(form).entries()) as Record<string,string>;
      try {
        const url=new URL(input.url);
        for(const key of Array.from(url.searchParams.keys())){
          if(/^utm_|^(fbclid|gclid)$/i.test(key))url.searchParams.delete(key);
        }
        url.hash="";
        input.url=url.href;
      }catch{setStatus("Revisa la dirección de la fuente.");return}
      if(await run({...input,action:"save"})){form.reset();setFilter("")}
    }}>
      <label>Jugador<input required name="player" minLength={2} maxLength={80} className={field} placeholder="Nombre completo"/></label>
      <label>Club relacionado<select required name="club" defaultValue="" className={field}>
        <option value="">Elegir equipo</option>
        {clubs.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Situación<select required name="stage" className={field}>{Object.entries(steps).map(([id,s])=><option key={id} value={id}>{s}</option>)}</select></label>
      <label>Fecha de la fuente<input type="date" required name="day" defaultValue={today()} max={today()} className={field}/></label>
      <label className="sm:col-span-2">Publicación original en X o artículo de prensa<input required type="url" name="url" maxLength={1000} placeholder="https://…" className={field}/></label>
      <label className="sm:col-span-2">Hilo de Transfermarkt (opcional)<input type="url" name="thread" maxLength={1000} placeholder="https://www.transfermarkt.pe/…" className={field}/></label>
      <button type="submit" disabled={busy} className="rounded-lg px-3 py-2 bg-primary text-primary-foreground font-bold disabled:opacity-50">Guardar referencia</button>
    </form>
    <p className="mt-2 text-primary" role="status">{status}</p>
    {entries.length>0 && <div className="mt-4">
      <input type="search" className={field} aria-label="Filtrar referencias por jugador" placeholder="Buscar jugador en las últimas 250 referencias" value={filter} onChange={e=>setFilter(e.target.value)}/>
      {matching.map(e=>{
        const published=posts.find(p=>p.id===e.post_id);
        return <div key={e.id} className="border-t mt-3 pt-3">
          <strong>{e.player} · {clubs.find(c=>c.id===e.club)?.name}</strong>
          <p>{e.occurred_on.split("-").reverse().join("/")} · {steps[e.stage]}</p>
          {published || e.captured ? <p className="text-primary">{published?"Ya figura en el radar público":"Ya captado por X"} {(published?.handle||e.handle) && "· @"+(published?.handle||e.handle)}</p> : null}
          <div className="flex flex-wrap gap-4 mt-2">
            <a href={e.source_url} className="underline" target="_blank" rel="noopener noreferrer">Original ↗</a>
            {e.thread_url && <a href={e.thread_url} className="underline" target="_blank" rel="noopener noreferrer">Hilo ↗</a>}
            <button disabled={busy} onClick={()=>run({action:"archive",id:e.id})} className="text-muted-foreground">Archivar</button>
          </div>
        </div>
      })}
      {!matching.length && <p>Sin referencias para esa búsqueda.</p>}
    </div>}
  </details>
}
