import { useState } from "react";
import { standings } from "@/lib/standings.mjs";

type Score = [number | null, number | null];
type Season = {
  names: Record<string,string>;
  stages: {id:string; label:string; teams:string[]}[];
  tables: {id:string; label:string; stages:string[]; adjustments:{team:string; delta:number; reason:string}[]}[];
  fixtures: {id:string; stage:string; round:number; homeId:string; awayId:string; homeScore?:number; awayScore?:number}[];
  rules: {win:number; draw:number; loss:number; order:string[]};
  basesUrl:string; fixtureUrl:string;
};
const shortcuts: [string,Score][] = [["1", [1,0]], ["X",[0,0]], ["2",[0,1]]];

// Mounted only after validateSeason confirms publication.
export default function Simulator({season, favorite}: {season: Season; favorite: string}) {
  const [picks, setPicks] = useState(new Map<string, Score>());
  const [stageId, setStage] = useState(season.stages.find(g => g.teams.includes(favorite))?.id ?? season.stages[0].id);
  const [round, setRound] = useState<number>();
  const [tableId, setTable] = useState("");
  const tables = season.tables.filter(t => t.stages.includes(stageId));
  const table = tables.find(t => t.id === tableId) ?? tables[0];
  const matches = season.fixtures.filter(f => f.stage === stageId);
  const rounds = [...new Set(matches.map(f => f.round))].sort((a,b) => a-b);
  const current = round ?? rounds.find(r => matches.some(f => f.round === r && f.homeScore == null)) ?? rounds.at(-1);
  const rows = standings(season, table, picks);
  const actual = standings(season, table);
  const change = (id: string, score?: Score) => {
    const next = new Map(picks);
    if (!score || score.every(x => x == null)) next.delete(id);
    else next.set(id, score);
    setPicks(next);
  };
  return <section className="panel my-5 p-3">
    <h2 className="font-bold text-xl mb-3">Simula la tabla</h2>
    <div className="flex gap-2 flex-wrap mb-3">
      <select className="bg-muted p-2 rounded-lg" aria-label="Fase o grupo" value={stageId}
        onChange={e => {setStage(e.target.value); setRound(undefined); setTable("");}}>
        {season.stages.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
      </select>
      <select className="bg-muted p-2 rounded-lg" aria-label="Fecha" value={current} onChange={e => setRound(Number(e.target.value))}>
        {rounds.map(r => <option key={r} value={r}>Fecha {r}</option>)}
      </select>
      <button className="action" onClick={() => setPicks(new Map())}>Borrar simulación</button>
    </div>
    <p className="text-xs text-muted-foreground mb-4">1 carga 1–0, X carga 0–0 y 2 carga 0–1. Puedes editar ambos goles. Solo se suman marcadores completos.</p>
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        {matches.filter(f => f.round === current).map(f => {
          const final = f.homeScore != null;
          const goals: Score = final ? [f.homeScore, f.awayScore] : picks.get(f.id) ?? [null,null];
          return <div className="border-t py-3" key={f.id}>
            <div className="flex gap-2 items-center text-sm">
              <span className="text-right flex-1">{season.names[f.homeId]}</span>
              {[0,1].map(i => <input key={i} className="text-center bg-muted rounded-lg w-11 h-11"
                aria-label={"Goles de " + season.names[i ? f.awayId : f.homeId]} inputMode="numeric"
                readOnly={final} value={goals[i] ?? ""} placeholder="–"
                onChange={e => {
                  if (!/^\d{0,2}$/.test(e.target.value)) return;
                  const next: Score = [...goals];
                  next[i] = e.target.value === "" ? null : Number(e.target.value);
                  change(f.id, next);
                }} />)}
              <span className="flex-1">{season.names[f.awayId]}</span>
            </div>
            {final ? <p className="text-center text-xs mt-2">Final</p> :
              <div className="flex gap-2 justify-center mt-2">
                {shortcuts.map(([label,score]) => <button key={label} className="action" onClick={() => change(f.id,score)}>{label}</button>)}
                <button className="action" onClick={() => change(f.id)}>Limpiar</button>
              </div>}
          </div>;
        })}
      </div>
      <div>
        <select className="bg-muted p-2 rounded-lg" aria-label="Tabla" value={table.id} onChange={e => setTable(e.target.value)}>
          {tables.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <table className="w-full text-center text-sm tabular-nums mt-2" aria-live="polite">
          <caption className="text-xs mb-2">Posiciones {picks.size ? "simuladas" : "actuales"} · Cambio en puntos</caption>
          <thead><tr><th>#</th><th className="text-left">Equipo</th><th>PJ</th><th>DG</th><th>Pts</th><th>+/−</th></tr></thead>
          <tbody>{rows.map(row => {
            const delta = row.points - actual.find(r => r.id === row.id).points;
            return <tr key={row.id} className={"border-t " + (row.id === favorite ? "text-primary" : "")}>
              <td>{row.rank}</td><td className="text-left p-2">{season.names[row.id]}</td>
              <td>{row.played}</td><td>{row.goalDifference}</td><td>{row.points}</td><td>{delta ? "+" + delta : "–"}</td>
            </tr>;
          })}</tbody>
        </table>
        {table.adjustments.map((a,i) => <p className="text-xs" key={i}>{season.names[a.team]} · {a.delta} pts · {a.reason}</p>)}
      </div>
    </div>
    <div className="flex gap-4 text-sm underline mt-3"><a href={season.basesUrl}>Bases</a><a href={season.fixtureUrl}>Fixture oficial</a></div>
  </section>;
}
