import { useSearchParams } from "react-router-dom";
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
  const [, setParams] = useSearchParams();
  const rows = ranking(cases, club);
  const totals = rows.flatMap(row => row.items);
  const related = selectPosts(club).filter(p => contextOnly[p.id]);
  const qualified = rows.filter(row => row.rate !== null).length;
  const selection = clubs.filter(c => posts.some(p => p.clubs[c.id]));
  function choose(team: string) {
    setParams({ ver:"x", vista:"ranking", ...(team ? {club:team} : {}) }, { replace:true });
  }
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
      <div><h2 className="text-xl font-bold">Aciertos del mercado</h2>
        <p className="text-xs text-muted-foreground">Corte al {reviewedThrough} · Hora de Lima</p></div>
      <select className="rounded-xl py-3 px-2 max-w-full bg-muted text-sm" aria-label="Filtrar ranking por equipo"
        value={club} onChange={e => choose(e.target.value)}>
        <option value="">Todos los equipos</option>
        {selection.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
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
    {qualified < 2 && <p className="rumor-note">Estamos reuniendo casos. Para comparar a dos periodistas, cada uno necesita al menos {minimumResolved} pronósticos resueltos en esta selección. Mientras tanto, las fichas aparecen en orden alfabético.</p>}
    <details className="panel px-4 my-4 text-sm">
      <summary className="cursor-pointer font-semibold py-3">Cómo calculamos los aciertos</summary>
      <div className="space-y-2 pb-4 text-muted-foreground">
        <p>Evaluamos una afirmación concreta sobre un jugador y su destino por periodista. Si repite la información, cuenta solo la primera publicación anterior al anuncio.</p>
        <p>La bienvenida del club de destino confirma el acierto. Para marcar un fallo exigimos evidencia fechada que descarte el pase. Los casos abiertos no suman ni restan.</p>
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
            {qualified >= 2 && row.rank !== null && <strong className="text-primary">#{row.rank}</strong>}
            <div className="flex-1">
              <h3 className="font-bold">{row.author}</h3>
              <p className="text-xs text-muted-foreground">@{row.handle}</p>
            </div>
            {row.rate !== null && <strong className="text-emerald-400">{(row.rate * 100).toFixed(1).replace(".",",")}%</strong>}
            <ChevronDown size={17} className="group-open:rotate-180" />
          </div>
          <div className="flex flex-wrap text-sm gap-x-4 mt-3">
            <span>{row.hits} {row.hits === 1 ? "acierto" : "aciertos"}</span>
            <span>{row.misses} {row.misses === 1 ? "fallo" : "fallos"}</span>
            <span>{row.pending} {row.pending === 1 ? "pendiente" : "pendientes"}</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {row.medianHours != null && <p>Anticipación mediana · {duration(row.medianHours)}</p>}
            {row.firsts > 0 && <p>Primicias en la muestra · {row.firsts}</p>}
            {row.rate === null && <p className="mt-2">{row.resolved} de {minimumResolved} casos resueltos para mostrar la tasa</p>}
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
