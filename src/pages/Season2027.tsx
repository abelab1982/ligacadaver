import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronRight, Search, Share2, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { Seo } from "@/components/Seo";
import { clubs, allMoves, cutoff, filterClubs, marketPath } from "@/data/market2027.mjs";
import { findRoute } from "@/data/seoRoutes.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { season, ready } from "@/data/season2027.mjs";
import Simulator from "@/components/Simulator2027";
import "./Season2027.css";

type Club = typeof clubs[number];
const key = "liga1calc:favorite";
function readFavorite() {
  try { return localStorage.getItem(key) || ""; } catch { return ""; }
}
function Crest({ club }: { club: Club }) {
  const url = getTeamLogo(club.id);
  return <span className="crest" aria-hidden>{url ? <img src={url} alt="" /> : club.id === "man" ? "CAM" : "USM"}</span>;
}

function ClubDetails({ club, favorite, toggle }: { club: Club; favorite: boolean; toggle: () => void }) {
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState("");
  const share = async () => {
    const url = new URL(marketPath(club), window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Refuerzos de " + club.name + " · 2027", url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Enlace copiado");
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setFallback(url);
    }
  };
  const count = club.moves.filter(m => m.announced).length;
  return <>
    <Link to="/2027" className="action mb-4"><ArrowLeft size={16} /> Todos los equipos</Link>
    <section className="panel p-4 sm:p-6">
      <div className="flex gap-3 items-center">
        <Crest club={club} />
        <div><p className="kicker">Refuerzos 2027</p><h1 className="text-2xl sm:text-4xl font-bold tracking-tight">{club.name}</h1></div>
      </div>
      <div className="flex flex-wrap gap-2 mt-5">
        <button className="action" aria-pressed={favorite} onClick={toggle}>
          <Star size={16} fill={favorite ? "currentColor" : "none"} />{favorite ? "Mi equipo" : "Guardar equipo"}
        </button>
        <button className="action" onClick={share}><Share2 size={16} /> Compartir</button>
      </div>
      <p role="status">{message}</p>
      {fallback && <input aria-label="Copia el enlace" className="w-full bg-muted p-3" readOnly value={fallback} onFocus={e => e.target.select()} />}
      <p className="my-5 text-sm text-muted-foreground">{count} anunciados · {club.moves.length - count} reportados · {cutoff}</p>
      <ul>
        {[...club.moves].sort((a,b) => Number(b.announced) - Number(a.announced)).map(m => (
          <li className="flex justify-between items-center gap-2 border-t py-4" key={m.player}>
            <div><h2 className="font-semibold">{m.player}</h2>
              <p className="text-sm text-muted-foreground">{m.kind}{m.from && " · " + m.from}</p>
            </div>
            <div className="text-right text-xs shrink-0">
              <span className={m.announced ? "text-emerald-400" : "text-muted-foreground"}>
                {m.announced ? "Anunciado" : "Reportado"}
              </span><br />
              <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center py-2 underline underline-offset-4"
                aria-label={"Fuente de " + m.player + " en " + m.source.label}>{m.source.label}<ArrowUpRight size={12} /></a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  </>;
}

function Directory({ favorite }: { favorite: string }) {
  const [query, setQuery] = useState("");
  const [announced, setAnnounced] = useState(false);
  const visible = filterClubs(query, announced).sort((a,b) =>
    Number(b.id === favorite) - Number(a.id === favorite) || a.name.localeCompare(b.name, "es"));
  return <>
    <section className="market-hero">
      <div className="pitch" aria-hidden><div /></div>
      <div className="relative">
        <p className="kicker">Liga 1 Perú &nbsp; / &nbsp; 2027</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-2">Mercado de pases</h1>
        <p className="mt-3 text-sm text-slate-200">{allMoves.length} movimientos · {clubs.length} clubes · {cutoff}</p>
      </div>
    </section>
    {!ready && <div className="panel flex items-center gap-3 p-4 mt-3">
      <CalendarDays className="text-primary shrink-0" size={22} />
      <div className="text-sm"><strong>Fixture 2027 · Sorteo por confirmar</strong>
        <p className="text-muted-foreground">Podrás simular las fechas cuando se publiquen el calendario y las bases.</p>
      </div>
    </div>}
    {ready && <Simulator season={season} favorite={favorite} />}
    <div className="flex flex-wrap gap-2 mt-6 mb-3">
      <label className="panel flex items-center gap-2 px-3 flex-auto">
        <Search size={18} className="text-muted-foreground" />
        <input className="bg-transparent h-12 w-full min-w-0 text-base" type="search" value={query}
          aria-label="Buscar equipo o jugador" placeholder="Buscar equipo o jugador" onChange={e => setQuery(e.target.value)} />
      </label>
      <button className="action" aria-pressed={announced} onClick={() => setAnnounced(!announced)}>
        {announced && <Check size={16} />} Solo anunciados
      </button>
    </div>
    <p role="status" className="text-xs text-muted-foreground mb-4">
      {visible.length ? visible.reduce((sum,c) => sum + c.moves.length, 0) + " movimientos en " + visible.length + (visible.length === 1 ? " club" : " clubes") : "No se encontraron movimientos."}
      {(query || announced) && <button className="ml-2 underline text-primary py-2" onClick={() => {setQuery(""); setAnnounced(false);}}>Limpiar filtros</button>}
    </p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {visible.map(c => (
        <Link className="panel club" key={c.id} to={marketPath(c)}>
          <div className="flex items-center gap-3">
            <Crest club={c} />
            <div className="min-w-0 flex-1">
              {c.id === favorite && <span className="kicker inline-flex items-center gap-1"><Star size={12} fill="currentColor" /> Mi equipo</span>}
              <h2 className="font-bold leading-tight">{c.name}</h2>
              <p className="text-xs text-muted-foreground mt-1">{c.moves.length} {c.moves.length === 1 ? "movimiento" : "movimientos"}</p>
            </div>
            <ChevronRight className="text-muted-foreground" size={18} />
          </div>
          <p className="mt-3 text-sm">{c.moves.slice(0, 2).map(m => m.player).join(" · ")}
            {c.moves.length > 2 && <span className="text-primary"> +{c.moves.length-2}</span>}</p>
        </Link>
      ))}
    </div>
  </>;
}

export default function Season2027() {
  const { slug } = useParams();
  const [favorite, setFavorite] = useState(readFavorite);
  const [warning, setWarning] = useState("");
  const club = clubs.find(c => c.slug === slug);
  if (slug && !club) return <Navigate to="/2027" replace />;
  const route = findRoute(club ? marketPath(club) : "/2027");
  function toggle() {
    const next = favorite === club.id ? "" : club.id;
    setFavorite(next);
    try { localStorage.setItem(key, next); }
    catch { setWarning("No se pudo guardar la preferencia en este navegador."); }
  }
  return <div key={route.path} className="h-full overflow-y-auto bg-background custom-scrollbar">
    <Seo title={route.title} description={route.description} path={route.path} />
    <Header />
    <main className={"market mx-auto px-3 sm:px-6 pt-4 pb-16 " + (club ? "max-w-3xl" : "max-w-6xl")}>
      {warning && <p role="alert">{warning}</p>}
      {club ? <ClubDetails club={club} favorite={favorite === club.id} toggle={toggle} /> : <Directory favorite={favorite} />}
      <aside className="mt-5 text-sm text-muted-foreground leading-relaxed">
        <p><strong className="text-emerald-400">Anunciado</strong> indica que la fuente recoge un anuncio del club.
          <strong className="text-foreground"> Reportado</strong> indica que lo publicó la prensa y aún no verificamos el anuncio.</p>
        <p className="mt-2">El mercado incluye préstamos y retornos. La lista de clubes es de seguimiento y no acredita su participación ni la inscripción de los jugadores.</p>
        <Link to="/historico/2026" className="action mt-5">Ver histórico 2026 <ChevronRight size={16} /></Link>
      </aside>
    </main>
  </div>;
}
