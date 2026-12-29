import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronRight, Search, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { Seo } from "@/components/Seo";
import { clubs, categories, cutoff, describe, filterClubs, marketPath, statusOf } from "@/data/market2027.mjs";
import { findRoute } from "@/data/seoRoutes.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { season, ready } from "@/data/season2027.mjs";
import XMarket, { MovePosts } from "@/components/XMarket";
import Simulator from "@/components/Simulator2027";
import { ShareMarket } from "@/components/ShareMarket";
import { measure } from "@/lib/measurement";
import { radarPath } from "@/lib/audience.mjs";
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
  return { active, announced, query, update, suffix: (()=>{const p=new URLSearchParams();for(const k of ["q","ver","anuncios"])if(params.get(k))p.set(k,params.get(k)!);return p.size?"?"+p:""})() };
}

function MarketTabs({ counts }: { counts: number[] }) {
  const { active, announced, query, update } = useMarketView();
  return <div className="market-tabs" role="group" aria-label="Tipo de movimiento">
    {sections.map((category, i) => (
      <button key={category} aria-pressed={category === active}
        onClick={() => { if(category!==active)measure("tab",category);update(category,announced,query); }}>
        {categories[category]} <b>{counts[i]}</b>
      </button>
    ))}
  </div>;
}

function AnnouncedFilter() {
  const { active, query, announced, update } = useMarketView();
  if (active === "voceados") return null;
  return <button className="action" aria-pressed={announced} onClick={() => { if(!announced)measure("announced");update(active,!announced,query); }}>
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
  const route = findRoute(marketPath(club));
  const rumors = active === "voceados";
  const entries = [...club[active]].filter(m => !announced || m.announced);
  if (!rumors) entries.sort((a,b) => Number(b.announced) - Number(a.announced));
  return <>
    <Link to={"/" + suffix} className="action mb-4"><ArrowLeft size={16} /> Todos los equipos</Link>
    <section className="panel p-4 sm:p-6">
      <div className="flex gap-3 items-center">
        <Crest club={club} />
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight">{route.heading}</h1>
          {!announced && <p className="text-sm text-muted-foreground mt-1">{route.highlight}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-5">
        <button className="action" aria-pressed={favorite} onClick={toggle}>
          <Star size={16} fill={favorite ? "currentColor" : "none"} />{favorite ? "Mi equipo" : "Guardar equipo"}
        </button>
        <ShareMarket path={marketPath(club)} title={categories[active]+" de "+club.name+" · Liga 1 2027"} bucket={club.id} tab={active} announced={announced} />
      </div>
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
              <a href={m.source.url} onClick={()=>measure("source_open")} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center py-2 underline underline-offset-4"
                aria-label={"Fuente de " + m.player + " en " + m.source.label}>{m.source.label}<ArrowUpRight size={12} /></a>
            </div>
            <MovePosts key={active + m.player} player={m.player} club={club.id} category={active} />
          </li>
        ))}
      </ul>
      {!announced && route.groups.filter(group => group.key !== active && group.entries.length > 0).map(group => (
        <details key={group.key} className="border-t text-sm">
          <summary className="cursor-pointer py-3 font-semibold">{group.label} de {club.name} ({group.entries.length})</summary>
          <ul className="space-y-3 pb-3">
            {group.entries.map(m => (
              <li key={m.player}>
                <strong>{m.player}</strong> · {m.status}
                <p className="text-muted-foreground">{m.detail} · {" "}
                  <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="underline"
                    onClick={() => measure("source_open")}>{m.source.label}</a>
                </p>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
    <nav aria-label="Más fichas" className="flex flex-wrap gap-2 mt-4">
      {route.related.map(link => (
        <Link key={link.path} className="action" to={link.path}>{link.label}<ChevronRight size={14} /></Link>
      ))}
    </nav>
  </>;
}

function Directory({ favorite }: { favorite: string }) {
  const { active, query, announced, suffix, update } = useMarketView();
  const counts = sections.map(k => filterClubs(query, announced && k !== "voceados", k).reduce((n,c) => n + c.moves.length, 0));
  const visible = filterClubs(query, announced, active);
  const total = visible.reduce((sum,c) => sum + c.moves.length, 0);
  const [typed,setTyped]=useState("");
  useEffect(()=>{
    if(typed.trim().length<2||typed!==query)return;
    const timer=window.setTimeout(()=>{
      measure(visible.length?"search_match":"search_empty");
      setTyped("");
    },900);
    return ()=>clearTimeout(timer);
  },[typed,query,visible.length]);
  const saved=clubs.find(c=>c.id===favorite);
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
    {saved && <Link className="panel club flex items-center gap-3 mt-3" to={marketPath(saved)}>
      <Crest club={saved}/><span className="flex-1"><span className="kicker block">Mi equipo</span>
      <strong>{saved.name}</strong></span><ChevronRight size={18}/></Link>}
    {!ready && <div className="panel flex items-center gap-3 p-4 mt-3">
      <CalendarDays className="text-primary shrink-0" size={22} />
      <div className="text-sm"><strong>Fixture 2027 · Sorteo por confirmar</strong>
        <p className="text-muted-foreground">Podrás simular las fechas cuando se publiquen el calendario y las bases.</p>
      </div>
    </div>}
    {ready && <Simulator season={season} favorite={favorite} />}
    <Link to="/2027/radar" className="panel club mt-3 flex items-center justify-between gap-2">
      <div><h2 className="font-bold">El mercado en X</h2>
        <p className="text-sm text-muted-foreground">Mensajes, fuentes y aciertos de periodistas por club</p></div>
      <ChevronRight className="text-primary shrink-0" size={20} />
    </Link>
    <MarketTabs counts={counts} />
    <div className="flex flex-wrap gap-2 mb-3">
      <label className="panel flex items-center gap-2 px-3 flex-auto">
        <Search size={18} className="text-muted-foreground" />
        <input className="bg-transparent h-12 w-full min-w-0 text-base" type="search" value={query}
          aria-label="Buscar equipo o jugador" placeholder="Buscar equipo o jugador" onChange={e => {setTyped(e.target.value);update(active,announced,e.target.value)}} />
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
  const {pathname}=useLocation();
  const showX = pathname.startsWith("/2027/radar");
  const { active, announced } = useMarketView();
  const [favorite, setFavorite] = useState(readFavorite);
  const [warning, setWarning] = useState("");
  const club = clubs.find(c => c.slug === slug);
  if (slug && !club) return <Navigate to="/2027" replace />;
  if (!slug&&!showX&&search.get("ver")==="x"){
    const next=new URLSearchParams(search);
    next.delete("ver");next.delete("vista");
    return <Navigate replace to={{pathname:radarPath(search.get("vista")),search:next.toString()}}/>;
  }
  const route = findRoute(showX ? pathname.replace(/\/$/,"") : club ? marketPath(club) : "/");
  function toggle() {
    const next = favorite === club.id ? "" : club.id;
    setFavorite(next);
    try { localStorage.setItem(key, next);if(next)measure("save_club",next); }
    catch { setWarning("No se pudo guardar la preferencia en este navegador."); }
  }
  return <div key={showX ? "x" : route.path} className="h-full overflow-y-auto bg-background custom-scrollbar">
    <Seo title={route.title} description={route.description} path={route.path} />
    <Header />
    <main className={"market mx-auto px-3 sm:px-6 pt-4 pb-16 " + (club ? "max-w-3xl" : "max-w-6xl")}>
      {warning && <p role="alert">{warning}</p>}
      {showX ? <XMarket /> : club ? <ClubDetails key={active + String(announced)} club={club} favorite={favorite === club.id} toggle={toggle} /> : <Directory favorite={favorite} />}
      {!showX && !club && <div className="flex flex-wrap gap-2 items-center mt-5">
        <ShareMarket key={active+String(announced)} path="/" bucket="market" tab={active} announced={announced} title={categories[active]+" por equipo · Liga 1 Perú 2027"} />
      </div>}
      {!showX && <aside className="mt-5 text-sm text-muted-foreground leading-relaxed">
        <p><strong className="text-emerald-400">Anunciado</strong> indica que la fuente recoge un anuncio del club.
          <strong className="text-foreground"> Reportado</strong> indica que lo publicó la prensa y aún no verificamos el anuncio.</p>
        <p className="mt-2">El mercado incluye préstamos y retornos. La lista de clubes es de seguimiento y no acredita su participación ni la inscripción de los jugadores.</p>
        <Link to="/historico/2026" className="action mt-5">Ver histórico 2026 <ChevronRight size={16} /></Link>
      </aside>}
    </main>
  </div>;
}
