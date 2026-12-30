import { FeedbackFooter } from "@/components/FeedbackFooter";
import { subscribe, version } from "@/lib/liveMarket.mjs";
import { useSyncExternalStore, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowDownLeft, ArrowUpRight, CircleCheck, ChevronRight, MessageSquareMore, Newspaper, Radar, Search, Star } from "lucide-react";
import { MarketCard } from "@/components/MarketCard";
import { MarketHeader } from "@/components/MarketHeader";
import { MarketRail } from "@/components/MarketRail";
import { Seo } from "@/components/Seo";
import { clubs, categories, cutoff, describe, filterClubs, marketPath, statusOf } from "@/data/market2027.mjs";
import { clubSource } from "@/data/xPosts2027.mjs";
import { findRoute } from "@/data/seoRoutes.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { season, ready } from "@/data/season2027.mjs";
import XMarket, { MovePosts } from "@/components/XMarket";
import Simulator from "@/components/Simulator2027";
import { ShareMarket } from "@/components/ShareMarket";
import { measure } from "@/lib/measurement";
import { radarPath } from "@/lib/audience.mjs";
import "./Season2027.css";
import { Latest, TeamHero } from "@/components/MarketHome";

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

const icons = { altas: ArrowDownLeft, bajas: ArrowUpRight, voceados: MessageSquareMore };
const colors: Record<string,string> = {
  ali:"#4073db", uni:"#e7b656", mel:"#ef3748", gar:"#61bce8", cri:"#60d4ef", shu:"#fa5343",
  cus:"#e9ab39", cie:"#ff3559", aas:"#427bff", cha:"#a84537", sba:"#ff8eb4", jpi:"#ffd547",
  com:"#993adf", gra:"#f45257", moq:"#c72b4f", adt:"#70cdff", man:"#305ef2", usm:"#8d9acb",
};
function tint(club: Club) {
  return { "--club-color": colors[club.id] ?? "#4073db" } as CSSProperties;
}
function MovementIcon({ category }: {category: Category}) {
  const Icon = icons[category];
  return <Icon aria-hidden size={17} strokeWidth={2.4}/>;
}
function MarketTabs({ counts }: { counts: number[] }) {
  const { active, announced, query, update } = useMarketView();
  return <div className="market-tabs" role="group" aria-label="Tipo de movimiento">
    {sections.map((category, i) => (
      <button key={category} data-move={category} aria-pressed={category === active}
        onClick={() => { if(category!==active)measure("tab",category);update(category,announced,query); }}>
        <span><MovementIcon category={category}/>{categories[category]}</span> <b>{counts[i]}</b>
      </button>
    ))}
  </div>;
}

function AnnouncedFilter() {
  const { active, query, announced, update } = useMarketView();
  if (active === "voceados") return null;
  return <button className="announced-toggle" role="switch" aria-checked={announced} onClick={() => { if(!announced)measure("announced");update(active,!announced,query); }}>
    Solo anunciados <span/>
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
  const account = clubSource(club.id);
  const rumors = active === "voceados";
  const entries = [...club[active]].filter(m => !announced || m.announced);
  if (!rumors) entries.sort((a,b) => Number(b.announced) - Number(a.announced));
  return <>
    <section className="profile">
      <div className="profile-heading" style={tint(club)}>
        <div className="profile-tools">
          <Link to={"/"+suffix}><ArrowLeft size={16}/> Mercado de pases 2027</Link>
          <ShareMarket path={marketPath(club)} title={categories[active]+" de "+club.name+" · Liga 1 2027"} bucket={club.id} tab={active} announced={announced} />
        </div>
        <div className="flex gap-4 items-center mt-3">
          <Crest club={club} />
          <div className="min-w-0 flex-1">
            <h1><span className="sr-only">Fichajes de </span>{club.name}<span className="sr-only"> 2027</span></h1>
            <p className="text-sm mt-1">Corte editorial · {cutoff}{version() > 0 && " + anuncios de X"}</p>
            {account && <a className="inline-flex items-center gap-1 text-sm text-sky-300 font-semibold py-1 break-all"
              aria-label={"X oficial de "+club.name+" @"+account.handle}
              href={account.profile} target="_blank" rel="noopener noreferrer" onClick={() => measure("source_open")}>
              @{account.handle} <ArrowUpRight size={14}/>
            </a>}
          </div>
          <button className="save-team" aria-pressed={favorite} onClick={toggle}
            aria-label={favorite ? "Quitar de Mi equipo" : "Guardar como Mi equipo"}>
            <Star size={21} fill={favorite ? "currentColor" : "none"}/>
          </button>
        </div>
      </div>
      <MarketTabs counts={sections.map(k => club[k].filter(m => !announced || k === "voceados" || m.announced).length)} />
      {rumors ? <p className="rumor-note">Versiones de prensa sujetas a cambios. Se cuentan aparte de las altas y bajas.</p> :
        <div className="flex items-center justify-between flex-wrap gap-2 my-2">
          <h2 className="font-bold">{categories[active]} ({entries.length})</h2><AnnouncedFilter />
        </div>}
      {entries.length === 0 && <p className="py-5 text-sm text-muted-foreground" role="status">
        {announced ? "Sin anuncios verificados. Desactiva el filtro para ver los reportes." :
          "Todavía no tenemos " + categories[active].toLowerCase() + " con fuente para este club."}
      </p>}
      {(rumors ? [false,true] : [false]).map(outgoing => {
        const moves = entries.filter(m => !rumors || Boolean(m.outgoing) === outgoing);
        if (!moves.length) return null;
        const heading = outgoing ? "Posibles salidas" : "Posibles llegadas";
        return <div key={String(outgoing)}>
          {rumors && <h2 className="group-heading" data-move={outgoing ? "bajas" : "altas"}>
            <MovementIcon category={outgoing ? "bajas" : "altas"}/>{heading}
          </h2>}
          <ul aria-label={rumors ? heading : categories[active]}>
            {moves.map(m => <li className="panel move-detail" key={m.player}>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3 className="font-bold text-base">{m.player}</h3>
                <span className={"move-status " + (rumors ? "pending" : "")}>
                  {!rumors && (m.announced ? <CircleCheck size={15}/> : <Newspaper size={15}/>)}
                  {statusOf(active, m)}
                </span>
              </div>
              <p className="text-sm mt-2">{rumors ? m.note : describe(active,m)}</p>
              {m.officialPost && <a href={m.officialPost.url} className="text-sky-300" target="_blank" rel="noopener noreferrer"
                onClick={() => measure("source_open")} aria-label={"Anuncio oficial de "+club.name+" sobre "+m.player}>
                <CircleCheck size={16}/> X oficial · {m.officialPost.label} <ArrowUpRight className="ml-auto" size={17}/>
              </a>}
              {m.officialPost?.url !== m.source.url && <a href={m.source.url} onClick={() => measure("source_open")} target="_blank" rel="noopener noreferrer"
                aria-label={"Fuente de " + m.player + " en " + m.source.label}>
                <span className="text-muted-foreground">{m.officialPost ? "Ver nota" : "Fuente"}</span> {m.source.label}<ArrowUpRight className="ml-auto" size={17}/>
              </a>}
              <MovePosts key={active + m.player} player={m.player} club={club.id} category={active} />
            </li>)}
          </ul>
        </div>;
      })}
      {entries.length > 0 && <MarketCard club={club} category={active} announced={announced} />}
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

function Directory({ favorite, choose }: { favorite: string; choose: () => void }) {
  const selected = clubs.find(c=>c.id===favorite);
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

  const label = total === 1 ? { altas: "alta", bajas: "baja", voceados: "vínculo" }[active] :
    active === "voceados" ? "vínculos" : categories[active].toLowerCase();
  return <>
    {selected ? <TeamHero club={selected} style={tint(selected)} choose={choose}/> : <section className="transfer-hero">
      <div className="market-wrap">
        <p className="kicker">Liga 1 Perú &nbsp; / &nbsp; 2027</p>
        <h1>Mercado <span>de pases</span></h1>
        <p>{clubs.length} clubes · Corte editorial · {cutoff}{version() > 0 && " + anuncios de X"}</p>
      </div>
    </section>}
    <div className="market-wrap">
    <Latest key={favorite} club={selected}/>
    {ready && <Simulator season={season} favorite={favorite} />}
    <div className="market-layout">
    <section className="directory">
    {selected && <div className="league-label"><h2>Mercado de pases 2027</h2><span>{clubs.length} clubes · Corte editorial · {cutoff}{version() > 0 && " + anuncios de X"}</span></div>}
    <MarketTabs counts={counts} />
    <div className="market-filters">
      <label className="panel flex items-center gap-2 px-3 flex-auto">
        <Search size={18} className="text-muted-foreground" />
        <input className="bg-transparent w-full min-w-0 text-base" type="search" value={query}
          aria-label="Buscar equipo o jugador" placeholder="Club o jugador" onChange={e => {setTyped(e.target.value);update(active,announced,e.target.value)}} />
      </label>
      <AnnouncedFilter />
    </div>
    {active === "voceados" && <p className="rumor-note">Posibles llegadas y salidas. Un jugador puede sonar para varios clubes. Cada vínculo se cuenta por separado.</p>}
    <div className="directory-heading">
      <h2>{categories[active]} por club</h2>
      <Link to="/2027/radar"><Radar size={18}/> Radar de X</Link>
      <span>Orden final de 2026</span>
    </div>
    <p role="status" className={query || announced || !visible.length ? "text-sm text-muted-foreground mb-3" : "sr-only"}>
      {visible.length ? total + " " + label + " en " + visible.length + (visible.length === 1 ? " club" : " clubes") : "Sin resultados en " + categories[active] + ". Prueba otra pestaña."}
      {(query || announced) && <button className="ml-2 underline text-primary py-2" onClick={() => update(active, false, "")}>Limpiar filtros</button>}
    </p>
    <div className="club-grid">
      {visible.map(c => (
        <Link className="panel market-club" key={c.id} to={marketPath(c) + suffix} style={tint(c)}>
          <div className="club-title">
            <Crest club={c} />
            <div className="flex-1 min-w-0">
              <h3>{c.name}</h3>
              <div className="club-counts">{sections.map(k => {
                const n = c[k].filter(m => !announced || k === "voceados" || m.announced).length;
                return <span key={k} data-move={k} title={categories[k]}>
                  <MovementIcon category={k}/><span className="sr-only">{categories[k]} </span>{n}
                </span>;
              })}</div>
            </div>
            {c.id === favorite ? <Star aria-label="Mi equipo" fill="currentColor" size={16}/> : <ChevronRight size={18}/>}
          </div>
          <ul>{c.moves.slice(0,2).map(m => <li key={m.player}>
            <span>{m.player}</span>
            <small>{active==="voceados" ? null : m.announced ? <CircleCheck size={15}/> : <Newspaper size={15}/>}
              {statusOf(active,m)}</small>
          </li>)}</ul>
          <div className="club-more">{query || c.moves.length <= 2 ? "Ver ficha del club" :
            active === "voceados" ? "Ver los "+c.moves.length+" voceados" :
            "Ver las "+c.moves.length+" "+categories[active].toLowerCase()}<ArrowRight size={18}/></div>
        </Link>
      ))}
    </div>
    </section>
    <MarketRail favorite={selected?.id}/>
    </div>
    </div>
  </>;
}

export default function Season2027() {
  useSyncExternalStore(subscribe, version, version);
  const { slug } = useParams();
  const [search] = useSearchParams();
  const {pathname}=useLocation();
  const showX = pathname.startsWith("/2027/radar");
  const { active, announced } = useMarketView();
  const picker=useRef<() => void>(null);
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
  function toggle(id: string) {
    const next = favorite === id ? "" : id;
    setFavorite(next);
    try { localStorage.setItem(key, next);if(next)measure("save_club",next); }
    catch { setWarning("No se pudo guardar la preferencia en este navegador."); }
  }
  return <div key={showX ? "x" : route.path} className="season-shell h-full overflow-y-auto custom-scrollbar">
    <Seo title={route.title} description={route.description} path={route.path} />
    <MarketHeader picker={picker} favorite={favorite} save={toggle}/>
    <main className={"market pb-16 " + (club ? "market-wrap profile-wrap" : showX ? "market-wrap radar-view pt-4" : "")}>
      {warning && <p role="alert">{warning}</p>}
      {showX ? <XMarket /> : club ? <ClubDetails key={active + String(announced)} club={club} favorite={favorite === club.id} toggle={() => toggle(club.id)} /> : <Directory favorite={favorite} choose={()=>picker.current?.()} />}
      {!showX && !club && <div className="market-wrap flex flex-wrap gap-2 items-center mt-5">
        <ShareMarket key={active+String(announced)} path="/" bucket="market" tab={active} announced={announced} title={categories[active]+" por equipo · Liga 1 Perú 2027"} />
      </div>}
      {!showX && <aside className="market-wrap mt-5 text-sm text-muted-foreground leading-relaxed">
        <p><strong className="text-foreground">Anunciado</strong> indica que hay un comunicado del club, publicado en su cuenta oficial de X o recogido por otra fuente.
          <strong className="text-foreground"> Reportado</strong> indica que lo publicó la prensa y aún no verificamos el anuncio.</p>
        <p className="mt-2">El mercado incluye préstamos y retornos. La lista de clubes es de seguimiento y no acredita su participación ni la inscripción de los jugadores.</p>
        <Link to="/historico/2026" className="action mt-5">Ver histórico 2026 <ChevronRight size={16} /></Link>
      </aside>}
    </main>
    <FeedbackFooter section={club?.name ?? (showX ? "Radar de X" : "Mercado de pases 2027")} />
  </div>;
}
