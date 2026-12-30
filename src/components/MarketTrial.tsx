import { preview } from "@/lib/marketPreview.mjs";
import { cases } from "@/data/marketReviews2027.mjs";
import { posts } from "@/data/xPosts2027.mjs";
import { clubs } from "@/data/market2027.mjs";

type Guess = {club?:string; player?:string; action?:string};
export type Analysis = Guess & {publish?:boolean; thread?:string; origins?:string[]; handle?:string; kind:string; reason:string; suggested?:string; hint?:Guess};
type Entry = {id:string; analysis?:Analysis};
export type Trial = {runs:number; started:string; analyzed:number; held:number; user_reads:number;
  ai_ready:boolean; slots:number; warnings:string[]};
const labels: Record<string,string> = {
  republicacion:"Cita o enlace a otra publicación",atribucion_externa:"Información atribuida a otra fuente",
  despedida_por_verificar:"Posible despedida oficial. Verifica el nombre y el video antes de registrar la baja.",
  cambio_negociacion:"Cambio o desmentido por contrastar",
  arrival:"Alta anunciada",departure:"Baja anunciada",denial:"Desmentido",forecast:"Pronóstico explícito",
  negotiation:"Negociación",renewal:"Renovación",hold:"En espera",sin_identidad:"Sin coincidencia con el catálogo",
  varios_jugadores:"Menciona varios jugadores",varios_clubes:"Menciona varios clubes",contexto_ambiguo:"Contexto ambiguo",
  fuente_o_club:"Falta verificar la fuente o el club",requiere_contexto:"Falta contexto",direccion_dudosa:"Destino incierto",
  negacion_o_condicion:"Negación o condición",anuncio_incompleto:"Anuncio incompleto",sin_afirmacion:"Sin afirmación explícita",
  sin_autor_verificado:"Autor pendiente",no_disponible:"Original no disponible"
};
const name = (id?:string)=>clubs.find(c=>c.id===id)?.name;
export function Assessment({item}:{item:Entry}){
  const a=item.analysis;
  if (!a) return null;
  const duplicate=posts.some(p=>p.id===item.id);
  return <div className="my-2 space-y-1 text-sm">
    {!duplicate && a.reason==="despedida_por_verificar" && <strong className="text-amber-400">Revisar despedida</strong>}
    <p className={duplicate||a.kind==="hold"?"text-muted-foreground":"text-emerald-400"}>
      {duplicate?"Ya figura en la web":a.kind==="hold"?"En espera · "+(labels[a.reason]||a.reason):labels[a.kind]}
    </p>
    <p>{[a.handle&&"@"+a.handle,a.player,name(a.club)].filter(Boolean).join(" · ")}</p>
    {a.origins?.map(id=><a className="block underline" key={id} href={"https://x.com/i/status/"+id} target="_blank" rel="noopener noreferrer">Ver publicación citada en X ↗</a>)}
    {a.publish && !duplicate && <p>Habilitado para publicación automática si no hay conflictos. Descartar retira el aviso del canal automático.</p>}
    {a.suggested && <p>Nombre por verificar · {a.suggested}</p>}
    {a.hint && <p>Propuesta de IA · {a.hint.player} · {name(a.hint.club)} · {labels[a.hint.action||""]}</p>}
  </div>;
}

export function MarketTrial({trial,pool,items}:{trial:Trial;pool:Entry[];items:Entry[]}){
  const simulation=preview(pool);
  const repeats=new Set([...simulation.repeated,...items.filter(i=>posts.some(p=>p.id===i.id)).map(i=>i.id)]);
  const resolved=simulation.cases.filter(c=>c.state!=="open").length-cases.filter(c=>c.state!=="open").length;
  return <section className="bg-card border rounded-xl p-4 mt-4 space-y-3 text-sm">
    <div className="flex items-center justify-between flex-wrap gap-2">
      <h2 className="font-bold text-lg">Revisión automática</h2>
      <span className="bg-amber-500/10 text-amber-500 rounded-lg px-3 py-1 font-semibold">Simulación editorial</span>
    </div>
    <p className="text-muted-foreground">Esta simulación incluye candidatos privados. Solo los anuncios oficiales con identidad y dirección verificadas pasan automáticamente al mercado.</p>
    <div className="grid grid-cols-3 gap-2 text-center">
      {[[trial.analyzed,"Analizados"],[simulation.changes.length,"Cambios"],[simulation.conflicts.length,"Conflictos"]].map(([n,label])=>
        <div className="bg-muted rounded-lg p-2" key={label}><strong className="block text-xl">{n}</strong><span className="text-xs">{label}</span></div>)}
    </div>
    <p>{trial.runs} tandas · {repeats.size} coincidencias con el archivo en la vista · {resolved} pronósticos resueltos adicionales</p>
    <p className="text-muted-foreground">{trial.ai_ready?"OpenRouter configurado · "+trial.slots+" de 600 consultas reservadas este mes":"Reglas locales activas · OpenRouter desactivado en la última tanda"}</p>
    {trial.warnings.some(w=>!w.startsWith("or_")) && <p role="alert">Cobertura parcial. Revisa las fuentes y la identificación de autores.</p>}
    {trial.warnings.includes("or_auth") && <p role="alert">OpenRouter rechazó la clave. Revisa el secreto en Supabase.</p>}
    {trial.warnings.includes("or_balance") && <p role="alert">Revisa el saldo y el límite de la clave en OpenRouter.</p>}
    {trial.warnings.some(w=>w==="or_unavailable"||w==="or_incomplete") && <p role="alert">OpenRouter no completó alguna consulta. Se mantuvo el análisis local.</p>}
    {simulation.changes.map(m=><details className="border-t pt-2" key={m.url}>
      <summary className="cursor-pointer">{m.player} · {m.club} · {m.status} · {m.sources} {m.sources===1?"cuenta":"cuentas"} en {m.signals} {m.signals===1?"publicación":"publicaciones"}</summary>
      {m.timeline.map(t=><p key={t.url} className="py-1"><a href={t.url} target="_blank" rel="noopener noreferrer" className="underline">@{t.handle}</a> · {t.status} · {new Date(t.date).toLocaleString("es-PE",{timeZone:"America/Lima"})}</p>)}
    </details>)}
    {simulation.conflicts.map(m=><p key={m.club+m.player}>{m.club} · {m.player} · {m.reason}</p>)}
    <details><summary className="cursor-pointer">Simular ranking</summary>
      {simulation.rows.map(row=><p key={row.handle} className="py-2 border-b">{row.author} · {row.hits} aciertos · {row.misses} fallos · {row.pending} pendientes</p>)}
    </details>
  </section>;
}
