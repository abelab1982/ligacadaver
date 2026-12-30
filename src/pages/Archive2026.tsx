import { FeedbackFooter } from "@/components/FeedbackFooter";
import { useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Trophy } from "lucide-react";
import { Header } from "@/components/Header";
import { Seo } from "@/components/Seo";
import { TeamLogo } from "@/components/TeamLogo";
import { initialTeams } from "@/data/teams";
import { teamIdToSlug } from "@/data/teamSlugs";
import { staticRoutes } from "@/data/seoRoutes.mjs";
import { outcomes, playoffs, sanctions, seasonTable } from "@/data/archive2026.mjs";

const base = "/historico/2026";
const labels = { acumulada: "Acumulada", apertura: "Apertura", clausura: "Clausura" };
const clubs = Object.fromEntries(initialTeams.map(team => [team.id, team]));
const name = (id: string) => clubs[id].name;
const logo = (id: string) => (
  <TeamLogo teamId={id} teamName={name(id)} abbreviation={clubs[id].abbreviation}
    primaryColor={clubs[id].primaryColor} size="sm" />
);
const outcomesFor = (id: string) => {
  if (outcomes.libertadores.includes(id)) return ["Libertadores", "text-emerald-400"];
  if (outcomes.sudamericana.includes(id)) return ["Sudamericana", "text-sky-400"];
  if (outcomes.descenso.includes(id)) return ["Descenso", "text-red-400"];
  return null;
};

export default function Archive2026() {
  const results = useRef<HTMLElement>(null);
  const [params] = useSearchParams();
  const value = params.get("tabla");
  const phase = value === "apertura" || value === "clausura" ? value : "acumulada";
  const table = seasonTable(phase);
  const { pathname } = useLocation();
  const route = staticRoutes.find(r => r.path === (pathname === "/" ? "/" : base))!;
  const adjustments = sanctions.filter(s => phase === "acumulada" || s.phase === phase);
  return (
    <div className="h-full overflow-y-auto bg-background custom-scrollbar">
      <Seo title={route.title} description={route.description} path={route.path} />
      <Header />
      <main className="scroll-mt-20 mx-auto max-w-6xl px-3 sm:px-6 pt-5 pb-16">
        {pathname === "/" && (
          <Link to="/2027" className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 hover:bg-primary/20">
            <span><strong className="block text-primary text-xs tracking-widest uppercase">Liga 1 · 2027</strong>
              <span className="text-sm font-semibold">Altas, bajas y voceados de tu equipo</span></span>
            <span className="text-primary text-xl" aria-hidden>→</span>
          </Link>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              Histórico · Liga 1 2026
            </h1>
            <div className="flex gap-3 items-center mt-2">
              <Trophy className="w-7 h-7 text-primary" aria-hidden />
              <p className="text-xl sm:text-3xl font-bold tracking-tight">Alianza Lima campeón</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Apertura · <b className="text-foreground">Alianza Lima</b>
            <br />Clausura · <b className="text-foreground">Sport Huancayo</b></p>
        </div>
        <button type="button" className="lg:hidden mb-4 py-2 px-3 rounded-lg bg-primary/10 text-primary text-sm font-semibold"
          onClick={() => results.current?.scrollIntoView({ block: "start" })}>Ver fechas y playoffs ↓</button>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_310px] gap-5 items-start">
          <section className="min-w-0 rounded-xl border bg-card overflow-hidden" aria-label="Tablas finales">
            <nav className="grid grid-cols-3 border-b" aria-label="Tabla de posiciones">
              {Object.entries(labels).map(([key, label]) => (
                <Link key={key} to={key === "acumulada" ? base : base + "?tabla=" + key}
                  aria-current={key === phase ? "page" : undefined}
                  className={"py-3 text-center text-sm font-semibold " + (key === phase
                    ? "text-primary bg-primary/10 border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}>
                  {label}
                </Link>
              ))}
            </nav>
            <p className="px-3 py-3 text-xs text-muted-foreground" aria-live="polite">
              {table.rounds} fechas · {table.matches} partidos · {table.goals} goles · {table.average.toFixed(2).replace(".", ",")} por fecha
            </p>
            <table className="w-full text-center text-xs sm:text-sm tabular-nums">
              <caption className="sr-only">Tabla final · {labels[phase]} 2026</caption>
              <thead className="text-muted-foreground bg-muted/70">
                <tr><th className="py-2 w-8">#</th><th className="text-left">Equipo</th><th>PJ</th>
                  {["G","E","P","GF","GC"].map(k => <th className="hidden sm:table-cell px-1" key={k}>{k}</th>)}
                  <th className="px-1">DG</th><th className="px-2">Pts</th></tr>
              </thead>
              <tbody>{table.teams.map((row, i) => {
                const tag = phase === "acumulada" ? outcomesFor(row.id)
                  : i === 0 ? ["Ganador del " + labels[phase], "text-primary"] : null;
                return (
                  <tr className="border-t border-border/60 hover:bg-muted/40" key={row.id}>
                    <td className="text-muted-foreground">{i + 1}</td>
                    <th scope="row" className="text-left font-medium py-2">
                      <Link to={base + "/equipos/" + teamIdToSlug[row.id]} className="flex gap-2 items-center hover:text-primary">
                        {logo(row.id)}
                        <span>{name(row.id)}
                          {tag && <span className={"block text-[11px] " + tag[1]}>{tag[0]}</span>}
                        </span>
                      </Link>
                    </th>
                    <td>{row.played}</td>
                    {[row.won,row.drawn,row.lost,row.goalsFor,row.goalsAgainst].map((n,k) =>
                      <td key={k} className="hidden sm:table-cell text-muted-foreground">{n}</td>)}
                    <td>{row.goalDifference > 0 ? "+" : ""}{row.goalDifference}</td>
                    <td className="font-bold text-primary">{row.points}
                      {row.deduction > 0 && <span className="block text-[10px] text-red-400" aria-label={row.deduction + " puntos descontados"}>−{row.deduction}</span>}
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
            <details className="border-t p-4 text-sm">
              <summary className="cursor-pointer font-semibold">Descuentos ya aplicados</summary>
              {adjustments.map(item => <p className="mt-2" key={item.id + item.phase}>
                {name(item.id)} · {item.phase} · −{item.points} (Res. {item.resolutions})
              </p>)}
              <a className="inline-block mt-3 underline text-primary" href="https://liga1.pe/tabla-de-posiciones/">Tabla y resoluciones de la Liga</a>
            </details>
          </section>
          <aside ref={results} className="space-y-4 scroll-mt-20">
            <section className="bg-card border rounded-xl p-4">
              <h2 className="font-bold mb-3">Resultados por fecha</h2>
              {(["apertura","clausura"] as const).map(key => (
                <div className="mt-3" key={key}>
                  <h3 className="text-sm text-muted-foreground mb-2">{labels[key]}</h3>
                  <div className="grid grid-cols-6 gap-1">
                    {Array.from({ length: 17 }, (_, i) =>
                      <Link key={i} to={base + "/" + key + "/fecha-" + (i + 1)}
                        aria-label={labels[key] + ", fecha " + (i + 1)}
                        className="bg-muted hover:bg-primary/20 rounded text-center text-sm py-2.5">{i + 1}</Link>)}
                  </div>
                </div>
              ))}
            </section>
            <section className="bg-card border rounded-xl p-4 text-sm">
              <h2 className="font-bold text-base">Playoffs</h2>
              {playoffs.map(series => <div key={series.stage} className="mt-3 border-t pt-3">
                <h3 className="text-muted-foreground mb-2">{series.stage}</h3>
                {series.legs.map(([h,x,y,a], i) =>
                  <p key={i} className="flex items-center gap-1 justify-between text-xs py-1">
                    <span className="flex-1">{name(String(h))}</span><b>{x} – {y}</b>
                    <span className="flex-1 text-right">{name(String(a))}</span>
                  </p>)}
                {series.penalties && <p className="text-primary mt-2 font-semibold">Alianza Lima ganó {series.penalties.join("–")} en penales.</p>}
              </div>)}
            </section>
            <section className="bg-card border rounded-xl p-4 text-sm">
              <h2 className="font-bold text-base mb-2">Copas de 2027</h2>
              <p>Sport Huancayo ganó el Clausura y llegó a semifinales. Obtuvo un cupo a la Libertadores pese a terminar sexto en la acumulada. Deportivo Garcilaso, cuarto, clasificó a la Sudamericana.</p>
              <p className="mt-3 text-muted-foreground">Los playoffs se muestran por separado y no suman puntos ni goles a la acumulada.</p>
            </section>
            <button type="button" className="lg:hidden text-primary py-2 text-sm"
              onClick={() => results.current?.closest("main")?.scrollIntoView()}>↑ Volver a la tabla</button>
          </aside>
        </div>
      </main>
      <FeedbackFooter section="Histórico 2026" />
    </div>
  );
}
