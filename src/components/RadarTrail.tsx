import { extractTrail } from "../../supabase/functions/x-radar/review.mjs";
import { useEffect, useState, useRef } from "react";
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

type Signal={id:string; posted_at:string; analysis?:{reason:string; player?:string; club?:string; thread?:string; origins?:string[]}};
export function RadarTrail({signals}:{signals:Signal[]}){
  const formRef=useRef<HTMLFormElement>(null);
  const [choices,setChoices]=useState<string[]>([]);
  const put=(key:string,value:string)=>{
    const input=formRef.current?.elements.namedItem(key) as HTMLInputElement | null;
    if(input)input.value=value;
  };
  function parse(text:string) {
    const {threads,sources}=extractTrail([text]);
    setChoices(sources);
    put("url",sources.length===1?sources[0]:"");
    put("thread",threads.length===1?threads[0]:"");
    setStatus(threads.length>1?"Hay varios hilos. Pega uno por vez.":sources.length>1?"Elige la fuente original y verifica la fecha.":sources.length?"Verifica jugador, club, fuente y fecha antes de guardar.":"Falta el enlace al reporte original.");
  }
  const flagged=signals.filter(s=>s.analysis?.thread || s.analysis?.reason==="cambio_negociacion" || s.analysis?.origins?.length);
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
    <div className="flex flex-wrap gap-2 my-3">
      {Object.entries({ali:"club-alianza-lima/184",uni:"universitario-de-deportes/6593",mel:"fbc-melgar/2734",cri:"club-sporting-cristal/1450",cie:"club-cienciano/2729",sba:"sport-boys-association/2730"}).map(([id,path])=>{
        const [slug,code]=path.split("/");
        return <a key={id} href={"https://www.transfermarkt.pe/"+slug+"/geruechte/verein/"+code} className="border px-2 py-1 rounded-lg" target="_blank" rel="noopener noreferrer">{clubs.find(c=>c.id===id)?.name} ↗</a>
      })}
    </div>
    <details className="my-3"><summary className="cursor-pointer">Pistas por contrastar</summary>
      <a href="https://www.diariogrupopanorama.com/guillermo-viscarra-interesa-cienciano-2027/" className="block underline my-2" target="_blank" rel="noopener noreferrer">Viscarra y Cienciano · buscar el original de Ernesto Moreno Gamarra ↗</a>
      <a href="https://bolavip.com/pe/liga-1/jairo-concha-quedaria-libre-de-universitario-estos-equipos-grandes-de-la-liga-1-esperan-para-ficharlo" className="block underline" target="_blank" rel="noopener noreferrer">Concha · revisar la declaración en Sport Stream ↗</a>
    </details>
    {flagged.length>0 && <div className="mt-3 rounded-lg bg-muted p-3 space-y-2">
      <h3 className="font-semibold">Citas y cambios recientes detectados en X</h3>
      {flagged.map(s=><div key={s.id} className="border-t pt-2">
        <a href={"https://x.com/i/status/"+s.id} className="underline" target="_blank" rel="noopener noreferrer">{new Date(s.posted_at).toLocaleDateString("es-PE",{timeZone:"America/Lima"})} · {s.analysis?.player || "Reporte con cita"} {clubs.find(c=>c.id===s.analysis?.club)?.name} ↗</a>
        {s.analysis?.thread && <div>
          <a href={s.analysis.thread} target="_blank" rel="noopener noreferrer" className="underline">Revisar hilo de Transfermarkt ↗</a>
          <button className="block text-primary py-2" onClick={()=>parse([s.analysis?.thread,...(s.analysis?.origins||[]).map(id=>"https://x.com/i/status/"+id)].join(" "))}>Usar enlaces en el formulario</button>
        </div>}
        {s.analysis?.origins?.map(id=><a key={id} className="block text-primary" target="_blank" rel="noopener noreferrer" href={"https://x.com/i/status/"+id}>Publicación citada {id} ↗</a>)}
        {s.analysis?.reason==="cambio_negociacion" && <p>Posible cambio o desmentido por verificar</p>}
      </div>)}
    </div>}
    <label className="mt-4 block">Pega el hilo y las fuentes citadas
      <textarea className={field} rows={2} placeholder="Copia un fragmento del rumor con los enlaces. Solo se extraen direcciones." onPaste={e=>{
        e.preventDefault();
        const html=e.clipboardData.getData("text/html").slice(0,30000);
        const links=Array.from(html.matchAll(/href=["'](https:\/\/[^"'<>]+)["']/gi),m=>m[1].replaceAll("&amp;","&"));
        parse([e.clipboardData.getData("text/plain"),...links].join(" "));
      }}/>
    </label>
    {choices.length>1 && <select aria-label="Elegir publicación original" className={field} key={choices.join("|")} onChange={e=>put("url",e.target.value)}>
      <option value="">Elegir publicación original</option>
      {choices.map(link=><option key={link} value={link}>{link}</option>)}
    </select>}
    <form ref={formRef} className="grid gap-3 mt-4 sm:grid-cols-2" onSubmit={async e=>{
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
      if(await run({...input,action:"save"})){form.reset();setFilter("");setChoices([])}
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
