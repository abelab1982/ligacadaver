import { useSearchParams } from "react-router-dom";
import { getTeamLogo } from "@/data/teamLogos";
import { ChevronDown } from "lucide-react";
import { clubs } from "@/data/market2027.mjs";
import { selectPosts, posts } from "@/data/xPosts2027.mjs";
import { cases, contextOnly, reviewedThrough } from "@/data/marketReviews2027.mjs";
import { minimumResolved, ranking } from "@/lib/marketRanking.mjs";

const byId = new Map(clubs.map(c => [c.id, c.name] as const));
const format = new Intl.DateTimeFormat("es-PE", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle:"h23", timeZone:"America/Lima",
});
const duration = (hours: number) => hours == null ? "—" : hours < 1 ? "<1 h" :
  hours < 24 ? hours + " h" : Math.floor(hours / 24) + " d " + hours % 24 + " h";

function Evidence({item, title}: {item: {date:string; url:string; article?:string}; title:string}) {
  return <div className="flex flex-wrap items-center justify-between text-xs gap-x-3 py-1">
    <span>{title} · {format.format(new Date(item.date))}</span>
    <span className="flex gap-3">
      <a href={item.url} className="py-2 underline underline-offset-4" target="_blank" rel="noopener noreferrer">{item.article ? "Ver en X" : "Fuente"}</a>
      {item.article && <a href={item.article} className="py-2 underline underline-offset-4" target="_blank" rel="noopener noreferrer">Nota</a>}
    </span>
  </div>;
}

export default function MarketRanking({club}: {club: string}) {
  const [params, setParams] = useSearchParams();
  const order=params.get("orden")==="tiempo" ? "tiempo" : "tasa";
  const rows = ranking(cases, club);
  if(order==="tiempo") rows.sort((a,b)=>(b.medianHours??-1)-(a.medianHours??-1));
  const totals = rows.flatMap(row => row.items);
  const leadTimes=totals.filter(i=>i.state==="hit").map(i=>i.leadHours).sort((a,b)=>a-b);
  const median=leadTimes.length ? Math.floor((leadTimes[Math.floor(leadTimes.length/2)]+leadTimes[Math.floor((leadTimes.length-1)/2)])/2) : null;
  const related = selectPosts(club).filter(p => contextOnly[p.id]);
  const qualified = rows.filter(row => row.rate !== null).length;
  const selection = clubs.filter(c => posts.some(p => p.clubs[c.id]));
  function choose(team: string) {
    const next=new URLSearchParams(params);
    if(team) next.set("club",team); else next.delete("club");
    setParams(next,{replace:true});
  }
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
      <div><h2 className="text-xl font-bold">Resultados por periodista</h2>
        <p className="text-xs text-muted-foreground">Revisión editorial · {reviewedThrough} · Hora de Lima</p></div>
      <select className="rounded-xl py-3 px-2 max-w-full bg-muted text-sm" aria-label="Filtrar ranking por equipo"
        value={club} onChange={e => choose(e.target.value)}>
        <option value="">Todos los equipos</option>
        {selection.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </div>
    <div className="flex flex-wrap gap-2 mb-3 text-sm">
      {[["tasa","Por aciertos"],["tiempo","Por anticipación"]].map(([value,label])=>
        <button className="action" key={value} aria-pressed={order===value} onClick={()=>{
          const next=new URLSearchParams(params);
          if(value==="tiempo") next.set("orden",value); else next.delete("orden");
          setParams(next,{replace:true});
        }}>{label}</button>)}
    </div>
    <div className="grid grid-cols-3 gap-2 text-center mb-4" aria-live="polite">
      {[["hit","Aciertos"],["miss","Fallos"],["open","Pendientes"]].map(([state,label]) =>
        <div className="panel py-3" key={state}>
          <strong className={"text-2xl tabular-nums " + (state === "hit" ? "text-emerald-400" : state === "open" ? "text-primary" : "")}>
            {totals.filter(i => i.state === state).length}
          </strong>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>)}
    </div>
    {median!==null && <p className="text-sm mb-4">Anticipación mediana de los aciertos · <strong className="text-primary">{duration(median)}</strong></p>}
    {qualified < 2 && <p className="rumor-note">Estamos reuniendo casos. Para comparar a dos periodistas, cada uno necesita al menos {minimumResolved} pronósticos resueltos en esta selección. Las tasas quedan ocultas hasta alcanzar ese mínimo.</p>}
    {order==="tiempo" && <p className="text-sm mb-3 text-muted-foreground">Orden por anticipación mediana en los aciertos. Una sola observación puede dar un tiempo alto. Revisa cuántos casos lo respaldan.</p>}
    <details className="panel px-4 my-4 text-sm">
      <summary className="cursor-pointer font-semibold py-3">Cómo calculamos los aciertos</summary>
      <div className="space-y-2 pb-4 text-muted-foreground">
        <p>Evaluamos una afirmación concreta sobre un jugador y su destino por periodista. Si repite la información, cuenta solo la primera publicación anterior al anuncio. Las citas y las notas que reproducen el mismo reporte se atribuyen al autor original.</p>
        <p>La bienvenida del club de destino confirma el acierto. Para marcar un fallo exigimos evidencia fechada que descarte el pase. Los casos abiertos no suman ni restan.</p>
        <p>La cobertura muestra los destinos de todos los pronósticos revisados de cada periodista. Destacamos una especialidad si un equipo reúne al menos tres pronósticos y más de la mitad de su muestra global.</p>
        <p>La tasa divide los aciertos entre los aciertos y los fallos. La anticipación es la mediana del tiempo hasta el anuncio del club en X, en horas completas.</p>
        <p>Una primicia en la muestra exige dos o más pronósticos comparables de distintos periodistas. Solo se asigna al primero si no hay empate y el club confirma el pase.</p>
        <p>Un pase puede aparecer en los dos clubes y solo cuenta una vez en el total por periodista. Los filtros recalculan la muestra. Esta selección editorial no cubre toda la trayectoria de cada fuente.</p>
      </div>
    </details>
    {!rows.length && <p className="panel py-5 px-4 text-sm">Todavía no hay pronósticos evaluables para este club.
      <button onClick={() => choose("")} className="block text-primary py-2">Ver todos los equipos</button></p>}
    <div className="grid gap-3">
      {rows.map(row => <details key={row.handle} className="panel group px-4">
        <summary className="cursor-pointer list-none py-4">
          <div className="flex items-center gap-2">
            {order==="tasa" && qualified >= 2 && row.rank !== null && <strong className="text-primary">#{row.rank}</strong>}
            <div className="flex-1">
              <h3 className="font-bold">{row.author}</h3>
              <p className="text-xs text-muted-foreground">@{row.handle}</p>
            </div>
            {row.rate !== null && <strong className="text-emerald-400">{(row.rate * 100).toFixed(1).replace(".",",")}%</strong>}
            <ChevronDown size={17} className="group-open:rotate-180" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {row.specialty ? "Especialidad" : "Destinos cubiertos"}
            {row.coverage.map(c=><span key={c.id} className={"inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-1 "+(c.id===row.specialty?"text-primary font-bold":"")}>
              <img alt="" src={getTeamLogo(c.id)} className="h-4 w-4 object-contain"/>{byId.get(c.id)} · {c.count}
            </span>)}
          </div>
          <div className="flex flex-wrap text-sm gap-x-4 mt-3">
            <span>{row.hits} {row.hits === 1 ? "acierto" : "aciertos"}</span>
            <span>{row.misses} {row.misses === 1 ? "fallo" : "fallos"}</span>
            <span>{row.pending} {row.pending === 1 ? "pendiente" : "pendientes"}</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {row.medianHours != null && <p>Anticipación mediana · {duration(row.medianHours)}</p>}
            {row.firsts > 0 && <p>Primicias en la muestra · {row.firsts}</p>}
            {row.rate === null && <div className="mt-2">
              <progress className="w-full h-1.5 accent-primary" value={row.resolved} max={minimumResolved} aria-label={"Casos resueltos de "+row.author}/>
              <p>{row.resolved} de {minimumResolved} casos resueltos · {row.remaining===1?"Falta uno":"Faltan "+row.remaining} para mostrar la tasa</p>
            </div>}
          </div>
          <p className="text-primary text-xs mt-2">{row.items.map(i => i.player).join(" · ")}</p>
        </summary>
        {row.items.map(item => <div key={item.report.id} className="border-t py-3">
          <h4 className="text-sm font-semibold">{item.player} → {byId.get(item.destination)}</h4>
          <p className="text-xs text-muted-foreground py-1">{item.state === "open" ? "Pendiente de confirmación" :
            item.state === "hit" ? "Acierto · " + duration(item.leadHours) + " antes del anuncio" : "Fallo · " + item.outcome.reason}</p>
          <Evidence title="Reporte" item={item.report} />
          {item.outcome && <Evidence title={item.state === "hit" ? "Anuncio" : "Descarte"} item={item.outcome} />}
        </div>)}
      </details>)}
    </div>
    {related.length > 0 && <details className="panel px-4 mt-4">
      <summary className="py-4 cursor-pointer text-sm font-semibold">Reportes sin puntaje ({related.length})</summary>
      {related.map(p => <div key={p.id} className="py-2 border-t">
        <p className="font-semibold text-sm">{p.player} · {p.author}</p>
        <Evidence item={p} title={contextOnly[p.id]} />
      </div>)}
    </details>}
  </>;
}
