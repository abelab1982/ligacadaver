import { ArrowRight, CalendarDays, ChartNoAxesColumn, Radar } from "lucide-react";
import { Link } from "react-router-dom";
import { selectPosts } from "@/data/xPosts2027.mjs";
import { cases } from "@/data/marketReviews2027.mjs";
import { clubs } from "@/data/market2027.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { ready } from "@/data/season2027.mjs";

const shortDate = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", month: "short", day: "numeric" });
export function MarketRail({favorite=""}:{favorite?:string}) {
  const posts=selectPosts(favorite).filter(p=>!p.official).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  const team=clubs.find(c=>c.id===favorite);
  const hits = cases.filter(c => c.state === "hit").length;
  const pending = cases.filter(c => c.state === "open").length;
  const misses = cases.length - hits - pending;
  return <aside className="market-rail" aria-label="Actualidad">
    <section className="panel">
      <div className="flex items-center gap-2 mb-4">
        <Radar/><h2>Prensa en X</h2><Link to={favorite && posts.length ? "/2027/radar?club="+favorite : "/2027/radar"} className="ml-auto">Ver todo</Link>
      </div>
      {team && <p className="mb-2">{team.name}{!posts.length && " · Sin publicaciones de prensa revisadas por ahora."}</p>}
      {posts.slice(0,3).map(post => {
        const ids = Object.keys(post.clubs);
        const club = team || clubs.find(c => c.id === (ids.find(id => post.clubs[id] === "altas") ?? ids[0]));
        return <article key={post.id} className="border-t pt-4 pb-3 last:pb-0">
          <div className="flex gap-2 items-center">
            {club && <img alt={club.name} src={getTeamLogo(club.id)} className="w-6 h-6 object-contain"/>}
            <strong>{post.player}</strong>
            <time className="ml-auto whitespace-nowrap text-xs text-muted-foreground" dateTime={post.date}>
              {shortDate.format(new Date(post.date))}
            </time>
          </div>
          <p className="mt-2 mb-1">{post.context}</p>
          <Link to={"/2027/radar?autor=" + encodeURIComponent(post.handle)+(favorite?"&club="+favorite:"")}>@{post.handle}</Link>
        </article>;
      })}
    </section>
    <section className="panel">
      <h2 className="flex items-center gap-2"><ChartNoAxesColumn size={20}/>Seguimiento de fuentes</h2>
      <div className="flex flex-wrap gap-x-5 my-4 text-muted-foreground">
        <span><b>{hits}</b> {hits===1?"acierto":"aciertos"}</span>
        {misses > 0 && <span><b>{misses}</b> {misses===1?"fallo":"fallos"}</span>}
        <span><b>{pending}</b> {pending===1?"pendiente":"pendientes"}</span>
      </div>
      <Link to="/2027/radar/ranking" className="border-t flex items-center justify-between pt-4">
        Ver casos revisados <ArrowRight size={18}/>
      </Link>
    </section>
    {!ready && !favorite && <section className="panel flex gap-4 items-center">
      <CalendarDays className="text-muted-foreground shrink-0"/>
      <div><h2>Fixture 2027</h2><p className="mt-1">Sorteo por confirmar</p></div>
    </section>}
  </aside>;
}
