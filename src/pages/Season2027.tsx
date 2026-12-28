import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronRight, Search, Share2, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { Seo } from "@/components/Seo";
import { clubs, categories, cutoff, describe, filterClubs, marketPath, statusOf } from "@/data/market2027.mjs";
import { findRoute } from "@/data/seoRoutes.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { season, ready } from "@/data/season2027.mjs";
import XMarket, { MovePosts } from "@/components/XMarket";
import Simulator from "@/components/Simulator2027";
import "./Season2027.css";

type Club = typeof clubs[number];
type Category = keyof typeof categories;
const sections = Object.keys(categories) as Category[];

function useMarketView() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("ver");
  const active: Category = tab === "bajas" || tab === "voceados" ? tab : "altas";
  const announced = active !== "voceados" && params.get("anuncios") === "1";
  const query = params.get("q") ?? "";
  function update(category: Category, filter: boolean, search: string) {
    const next = new URLSearchParams();
    if (category !== "altas") next.set("ver", category);
    if (category !== "voceados" && filter) next.set("anuncios", "1");
    if (search) next.set("q", search);
    setParams(next, { replace: true });
  }
  return { active, announced, query, update, suffix: params.toString() ? "?" + params.toString() : "" };
}

function MarketTabs({ counts }: { counts: number[] }) {
  const { active, announced, query, update } = useMarketView();
  return <div className="market-tabs" role="group" aria-label="Tipo de movimiento">
    {sections.map((category, i) => (
      <button key={category} aria-pressed={category === active}
        onClick={() => update(category, announced, query)}>
        {categories[category]} <b>{counts[i]}</b>
      </button>
    ))}
  </div>;
}

function AnnouncedFilter() {
  const { active, query, announced, update } = useMarketView();
  if (active === "voceados") return null;
  return <button className="action" aria-pressed={announced} onClick={() => update(active, !announced, query)}>
    {announced && <Check size={16} />} Solo anunciados
  </button>;
}

const key = "liga1calc:favorite";
function readFavorite() {
  try { return localStorage.getItem(key) || ""; } catch { return ""; }
}
function Crest({ club }: { club: Club }) {
  const url = getTeamLogo(club.id);
  return <span className="crest" aria-hidden>{url ? <img src={url} alt="" /> : club.id === "man" ? "CAM" : "USM"}</span>;
}

function ClubDetails({ club, favorite, toggle }: { club: Club; favorite: boolean; toggle: () => void }) {
  const { active, announced, suffix } = useMarketView();
  const rumors = active === "voceados";
  const entries = [...club[active]].filter(m => !announced || m.announced);
  if (!rumors) entries.sort((a,b) => Number(b.announced) - Number(a.announced));
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState("");
  const share = async () => {
    const url = new URL(marketPath(club), window.location.origin);
    url.searchParams.set("ver", active);
    if (announced) url.searchParams.set("anuncios", "1");
    try {
      if (navigator.share) {
        await navigator.share({ title: categories[active] + " de " + club.name + " · 2027", url: url.href });
      } else {
        await navigator.clipboard.writeText(url.href);
        setMessage("Enlace copiado");
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setFallback(url.href);
    }
  };
  return <>
    <Link to={"/2027" + suffix} className="action mb-4"><ArrowLeft size={16} /> Todos los equipos</Link>
    <section className="panel p-4 sm:p-6">
      <div className="flex gap-3 items-center">
        <Crest club={club} />
        <div><p className="kicker">Mercado 2027</p><h1 className="text-2xl sm:text-4xl font-bold tracking-tight">{club.name}</h1></div>
      </div>
      <div className="flex flex-wrap gap-2 mt-5">
        <button className="action" aria-pressed={favorite} onClick={toggle}>
          <Star size={16} fill={favorite ? "currentColor" : "none"} />{favorite ? "Mi equipo" : "Guardar equipo"}
        </button>
        <button className="action" onClick={share}><Share2 size={16} /> Compartir</button>
      </div>
      <p role="status">{message}</p>
      {fallback && <input aria-label="Copia el enlace" className="w-full bg-muted p-3" readOnly value={fallback} onFocus={e => e.target.select()} />}
      <MarketTabs counts={sections.map(k => club[k].filter(m => !announced || k === "voceados" || m.announced).length)} />
      <div className="flex items-center gap-2 flex-wrap justify-between my-3">
        <p className="text-sm text-muted-foreground">Corte al {cutoff}</p>
        <AnnouncedFilter />
      </div>
      {rumors && <p className="rumor-note">Versiones de prensa. Pueden cambiar y no cuentan como altas o bajas.</p>}
      {entries.length === 0 && <p className="py-5 text-sm text-muted-foreground" role="status">
        {announced ? "Sin anuncios verificados. Desactiva el filtro para ver los reportes." :
          "Todavía no tenemos " + categories[active].toLowerCase() + " con fuente para este club."}
      </p>}
      <ul aria-label={categories[active]}>
        {entries.map(m => (
          <li className="border-t py-4" key={m.player}>
            <div className="flex justify-between items-center flex-wrap gap-2">
              <h2 className="font-semibold">{m.player}</h2>
              <span className={"move-status " + (rumors ? "pending" : m.announced ? "announced" : "")}>
                {statusOf(active, m)}
              </span>
            </div>
            <div className="flex gap-x-3 items-center justify-between flex-wrap text-xs">
              <p className="text-sm text-muted-foreground flex-1 min-w-[145px]">{describe(active, m)}</p>
              <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center py-2 underline underline-offset-4"
                aria-label={"Fuente de " + m.player + " en " + m.source.label}>{m.source.label}<ArrowUpRight size={12} /></a>
            </div>
            <MovePosts key={active + m.player} player={m.player} club={club.id} category={active} />
          </li>
        ))}
      </ul>
    </section>
  </>;
}

function Directory({ favorite }: { favorite: string }) {
  const { active, query, announced, suffix, update } = useMarketView();
  const counts = sections.map(k => filterClubs(query, announced && k !== "voceados", k).reduce((n,c) => n + c.moves.length, 0));
  const visible = filterClubs(query, announced, active).sort((a,b) =>
    Number(b.id === favorite) - Number(a.id === favorite) || a.name.localeCompare(b.name, "es"));
  const total = visible.reduce((sum,c) => sum + c.moves.length, 0);
  const label = total === 1 ? { altas: "alta", bajas: "baja", voceados: "vínculo" }[active] :
    active === "voceados" ? "vínculos" : categories[active].toLowerCase();
  return <>
    <section className="market-hero">
      <div className="pitch" aria-hidden><div /></div>
      <div className="relative">
        <p className="kicker">Liga 1 Perú &nbsp; / &nbsp; 2027</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-2">Mercado de pases</h1>
        <p className="mt-3 text-sm text-slate-200">{clubs.length} clubes · Actualizado el {cutoff}</p>
      </div>
    </section>
    {!ready && <div className="panel flex items-center gap-3 p-4 mt-3">
      <CalendarDays className="text-primary shrink-0" size={22} />
      <div className="text-sm"><strong>Fixture 2027 · Sorteo por confirmar</strong>
        <p className="text-muted-foreground">Podrás simular las fechas cuando se publiquen el calendario y las bases.</p>
      </div>
    </div>}
    {ready && <Simulator season={season} favorite={favorite} />}
    <Link to="/2027?ver=x" className="panel club mt-3 flex items-center justify-between gap-2">
      <div><h2 className="font-bold">El mercado en X</h2>
        <p className="text-sm text-muted-foreground">Lo que publicaron periodistas y clubes</p></div>
      <ChevronRight className="text-primary shrink-0" size={20} />
    </Link>
    <MarketTabs counts={counts} />
    <div className="flex flex-wrap gap-2 mb-3">
      <label className="panel flex items-center gap-2 px-3 flex-auto">
        <Search size={18} className="text-muted-foreground" />
        <input className="bg-transparent h-12 w-full min-w-0 text-base" type="search" value={query}
          aria-label="Buscar equipo o jugador" placeholder="Buscar equipo o jugador" onChange={e => update(active, announced, e.target.value)} />
      </label>
      <AnnouncedFilter />
    </div>
    {active === "voceados" && <p className="rumor-note">Posibles llegadas y salidas. Un jugador puede sonar para varios clubes. Cada vínculo se cuenta por separado.</p>}
    <p role="status" className="text-xs text-muted-foreground mb-4">
      {visible.length ? total + " " + label + " en " + visible.length + (visible.length === 1 ? " club" : " clubes") : "Sin resultados en " + categories[active] + ". Prueba otra pestaña."}
      {(query || announced) && <button className="ml-2 underline text-primary py-2" onClick={() => update(active, false, "")}>Limpiar filtros</button>}
    </p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {visible.map(c => (
        <Link className="panel club" key={c.id} to={marketPath(c) + suffix}>
          <div className="flex items-center gap-3">
            <Crest club={c} />
            <div className="min-w-0 flex-1">
              {c.id === favorite && <span className="kicker inline-flex items-center gap-1"><Star size={12} fill="currentColor" /> Mi equipo</span>}
              <h2 className="font-bold leading-tight">{c.name}</h2>
              <p className="text-xs text-muted-foreground mt-1">{categories[active]} · {c.moves.length}</p>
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
  const [search] = useSearchParams();
  const showX = !slug && search.get("ver") === "x";
  const { active, announced } = useMarketView();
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
  return <div key={showX ? "x" : route.path} className="h-full overflow-y-auto bg-background custom-scrollbar">
    <Seo title={route.title} description={route.description} path={route.path} />
    <Header />
    <main className={"market mx-auto px-3 sm:px-6 pt-4 pb-16 " + (club ? "max-w-3xl" : "max-w-6xl")}>
      {warning && <p role="alert">{warning}</p>}
      {showX ? <XMarket /> : club ? <ClubDetails key={active + String(announced)} club={club} favorite={favorite === club.id} toggle={toggle} /> : <Directory favorite={favorite} />}
      {!showX && <aside className="mt-5 text-sm text-muted-foreground leading-relaxed">
        <p><strong className="text-emerald-400">Anunciado</strong> indica que la fuente recoge un anuncio del club.
          <strong className="text-foreground"> Reportado</strong> indica que lo publicó la prensa y aún no verificamos el anuncio.</p>
        <p className="mt-2">El mercado incluye préstamos y retornos. La lista de clubes es de seguimiento y no acredita su participación ni la inscripción de los jugadores.</p>
        <Link to="/historico/2026" className="action mt-5">Ver histórico 2026 <ChevronRight size={16} /></Link>
      </aside>}
    </main>
  </div>;
}
