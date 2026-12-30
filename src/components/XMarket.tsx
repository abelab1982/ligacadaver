import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { clubs, marketPath } from "@/data/market2027.mjs";
import { ShareMarket } from "./ShareMarket";
import { measure } from "@/lib/measurement";
import MarketRanking from "./MarketRanking";
import { getTeamLogo } from "@/data/teamLogos";
import { forMove, selectPosts, radar, radarTeams, sourceCount, regional, developments } from "@/data/xPosts2027.mjs";

type Post = ReturnType<typeof selectPosts>[number];
type Widgets = {
  createTweet(id: string, target: HTMLElement, options: Record<string, string | boolean>): Promise<HTMLElement | undefined>;
};
type WidgetWindow = Window & { twttr?: { widgets?: Widgets } };
let loading: Promise<Widgets> | undefined;

// Fetch the official renderer only when the visitor asks to see a post.
// All simultaneous viewers on this page share one script request.
function getWidgets(): Promise<Widgets> {
  const host = window as WidgetWindow;
  if (host.twttr?.widgets?.createTweet) return Promise.resolve(host.twttr.widgets);
  if (!loading) {
    loading = new Promise<Widgets>((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        loading = undefined;
        reject(new Error("X unavailable"));
      };
      const timer = window.setTimeout(fail, 10000);
      script.async = true;
      script.src = "https://platform.twitter.com/widgets.js";
      script.referrerPolicy = "no-referrer";
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        if (host.twttr?.widgets?.createTweet) resolve(host.twttr.widgets);
        else fail();
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

function EmbeddedPost({ id }: { id: string }) {
  const target = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    const parent = target.current;
    if (!parent) return;
    // A stale result from an earlier filter change stays in a detached node.
    const mount = document.createElement("div");
    parent.replaceChildren(mount);
    let current = true;
    const fail = () => {
      if (!current) return;
      current = false;
      mount.remove();
      setState("failed");
    };
    const timer = window.setTimeout(fail, 15000);
    getWidgets().then(async api => {
      if (!current) return;
      const frame = await api.createTweet(id, mount, {
        theme: "dark", lang: "es", conversation: "none", align: "center", dnt: true,
      });
      if (!frame) fail();
      else if (current) setState("ready");
    }).catch(fail).finally(() => clearTimeout(timer));
    return () => { current = false; clearTimeout(timer); mount.remove(); };
  }, [id]);
  return <>
    {state !== "ready" && <p role="status" className="text-sm py-2 text-muted-foreground">
      {state === "loading" ? "Cargando desde X…" : "No se pudo mostrar el mensaje. Prueba el enlace a X o consulta la nota."}
    </p>}
    <div ref={target} />
  </>;
}

const formatter = new Intl.DateTimeFormat("es-PE", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Lima",
});
function Report({ post, compact = false }: { post: Post; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return <article className={compact ? "border-t py-3" : "panel p-4 sm:p-5"}>
    <div className="flex flex-wrap justify-between items-center gap-1 text-xs">
      <span className={"move-status " + (post.official ? "announced" : "")}>
        {post.official ? "Comunicado del club" : "Reporte periodístico"}
      </span>
      <time dateTime={post.date} className="text-muted-foreground">{formatter.format(new Date(post.date))} · Lima</time>
    </div>
    {!compact && <h2 className="mt-3 text-xl font-bold">{post.player}</h2>}
    <p className="mt-2 text-sm font-semibold">{post.author} <span className="font-normal text-muted-foreground">@{post.handle}</span></p>
    <p className="mt-1 text-sm leading-relaxed">{post.context}</p>
    {!compact && <div className="flex flex-wrap gap-3 mt-2 text-xs">
      {clubs.filter(c => post.clubs[c.id]).map(c => (
        <Link className="text-primary font-medium py-1" key={c.id} to={marketPath(c) + "?ver=" + post.clubs[c.id]}>
          {c.name} · {post.clubs[c.id]} →
        </Link>
      ))}
    </div>}
    <div className="flex flex-wrap gap-x-4 gap-y-1 items-center mt-3 text-sm">
      <button type="button" className="action" aria-expanded={open} onClick={() => {if(!open)measure("post_open");setOpen(!open)}}>
        {open ? "Ocultar mensaje" : "Ver mensaje aquí"}
      </button>
      <a className="inline-flex items-center py-3 gap-1" href={post.url} onClick={()=>measure("source_open")} target="_blank" rel="noopener noreferrer">Abrir en X <ArrowUpRight size={14}/></a>
      {post.article && <a className="underline underline-offset-4 py-3 text-muted-foreground" href={post.article} onClick={()=>measure("source_open")} target="_blank" rel="noopener noreferrer">Ver nota</a>}
    </div>
    {open && <EmbeddedPost id={post.id} />}
  </article>;
}

export function MovePosts({ club, player, category }: {club: string; player: string; category: string}) {
  const matches = forMove(club, category, player);
  const updates=developments.find(d=>d.player===player && d.clubs.includes(club));
  if (!matches.length && !updates) return null;
  return <details className="mt-2 bg-muted/40 rounded-xl px-3 group">
    <summary className="flex items-center justify-between cursor-pointer py-3 text-sm font-semibold">
      {updates ? "Evolución del pase" : matches.length === 1 ? "1 publicación en X" : matches.length + " publicaciones en X"}
      <ChevronDown className="group-open:rotate-180" size={16} />
    </summary>
    {updates && <History story={updates} />}
    {matches.map(post => <Report key={post.id} post={post} compact />)}
  </details>;
}

function History({story}:{story:typeof developments[number]}) {
  return <ol className="border-l-2 border-primary/50 pl-4 my-3 space-y-3 text-sm">
    {story.events.map(event=><li key={event.url}>
      <p className="text-xs text-primary font-semibold"><time dateTime={event.date}>{event.date.includes("T") ? formatter.format(new Date(event.date)) : event.date.split("-").reverse().join("/")}</time> · {event.label}</p>
      <p className="py-1">{event.detail}</p>
      <a className="text-xs underline underline-offset-4" href={event.url} target="_blank" rel="noopener noreferrer">{event.source} ↗</a>
    </li>)}
  </ol>;
}

function radarUrl(club = "", handle = "", directory = false) {
  const params = new URLSearchParams();
  if (club) params.set("club", club);
  if (handle) params.set("autor", handle);
  return "/2027/radar"+(directory?"/fuentes":"")+(params.size?"?"+params:"");
}

const teams = clubs.filter(c => radarTeams.includes(c.id));
const pendingNames = clubs.filter(c => !radarTeams.includes(c.id)).map(c => c.name);

function Sources({ selected }: { selected: string }) {
  return <>
    <nav aria-label="Fuentes por equipo" className="grid grid-cols-3 sm:grid-cols-6 gap-2 my-4">
      {teams.map(c => <Link key={c.id} to={radarUrl(selected === c.id ? "" : c.id, "", true)}
        aria-current={selected === c.id ? "page" : undefined}
        className={"flex flex-col gap-1.5 items-center justify-start rounded-xl border px-1 py-3 text-xs font-semibold text-center " +
          (selected === c.id ? "border-primary text-primary bg-primary/10" : "bg-card hover:border-primary/60")}>
        <img src={getTeamLogo(c.id) || undefined} alt="" className="object-contain w-9 h-9" />
        {c.name}
      </Link>)}
    </nav>
    <div className="mb-4 text-sm text-muted-foreground">
      <p><strong className="text-foreground">{teams.length} cuentas oficiales en X</strong> y {sourceCount} fuentes entre periodistas, medios y comunidades. Un comunicado confirma únicamente el movimiento que anuncia el propio club.</p>
      {pendingNames.length > 0 && <p className="mt-2">Cuenta de X por verificar · {pendingNames.join(" · ")}. Sus publicaciones no confirman movimientos.</p>}
      {selected && <Link className="inline-block py-2 text-primary" to={radarUrl("", "", true)}>Mostrar todas las fuentes</Link>}
    </div>
    <div className="grid gap-4">
      {!selected && <details className="panel p-4">
        <summary className="font-semibold cursor-pointer">Otras fuentes internacionales en evaluación</summary>
        {regional.map(s=><p key={s.handle} className="text-sm mt-3"><a className="text-primary underline" href={s.profile} target="_blank" rel="noopener noreferrer">{s.name} · @{s.handle}</a><br/>{s.reason}</p>)}
      </details>}
      {teams.filter(c => !selected || c.id === selected).map(c =>
        <section key={c.id} className="panel overflow-hidden">
          <div className="flex items-center justify-between flex-wrap gap-2 p-4 bg-muted/50">
            <h2 className="text-lg font-bold">{c.name}</h2>
            {selectPosts(c.id).length ? <Link className="text-sm font-semibold text-primary py-1" to={radarUrl(c.id)}>Ver mensajes →</Link> :
              <Link className="text-sm font-semibold text-primary py-1" to={marketPath(c)}>Ver ficha →</Link>}
          </div>
          {radar[c.id].map(source => {
            const count = selectPosts(c.id, source.handle).length;
            return <div key={source.handle} className="border-t px-4 py-3">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <h3 className="font-semibold">{source.name}</h3>
                <span className={"move-status " + (source.type === "Club" ? "announced" : "")}>{source.type === "Club" ? "Cuenta oficial" : source.type}</span>
              </div>
              <a className="inline-flex items-center text-primary text-sm gap-1 py-1.5" target="_blank" rel="noopener noreferrer"
                href={source.profile}>@{source.handle}<ArrowUpRight size={14} /></a>
              <p className="text-sm leading-relaxed text-muted-foreground">{source.reason}</p>
              {source.review && <p className="text-xs text-primary mt-1">Pendiente de verificar reportes recientes en X</p>}
              {(count > 0 || source.evidence) && <div className="flex flex-wrap gap-x-5 mt-1 text-sm">
                {count > 0 && <Link to={radarUrl(c.id, source.handle)} className="py-2 font-semibold">
                  {count === 1 ? "Ver 1 mensaje" : "Ver " + count + " mensajes"}</Link>}
                {source.evidence && <a className="py-2 underline underline-offset-4" rel="noopener noreferrer" target="_blank"
                  href={source.evidence}>Ver referencia</a>}
              </div>}
            </div>;
          })}
        </section>)}
    </div>
  </>;
}

export default function XMarket() {
  const [params, setParams] = useSearchParams();
  const view = useLocation().pathname.split("/").filter(Boolean).at(-1);
  const directory = view === "fuentes";
  const scores = view === "ranking";
  const club = clubs.find(c => c.id === params.get("club") && (directory ? radarTeams.includes(c.id) : selectPosts(c.id).length))?.id || "";
  const authors = [...new Map(selectPosts(club).map(p => [p.handle, p.author] as const)).entries()];
  const author = authors.find(([id]) => id === params.get("autor"))?.[0] || "";
  const results = selectPosts(club, author);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [view]);
  const filter = (team: string, handle = "") => setParams(radarUrl(team,handle).split("?")[1]||"", {replace:true});
  return <div ref={top} className="mx-auto max-w-2xl scroll-mt-20">
    <Link to="/?ver=voceados" className="action mb-4"><ArrowLeft size={16} /> Volver al mercado</Link>
    <section className="market-hero">
      <div className="pitch" aria-hidden><div /></div>
      <div className="relative">
        <p className="kicker">Liga 1 Perú · 2027</p>
        <h1 className="text-3xl font-extrabold tracking-tight my-2">{scores?"Ranking de dateros":directory?"Fuentes por equipo":"El mercado en X"}</h1>
        <p className="text-sm text-slate-200">Reportes revisados y comunicados oficiales de los clubes</p>
      </div>
    </section>
    <nav className="grid grid-cols-3 gap-1 my-4" aria-label="Radar de fichajes">
      {[
        {title:"Mensajes", url:radarUrl(selectPosts(club).length ? club : ""), current:!directory && !scores},
        {title:"Fuentes", url:radarUrl(radarTeams.includes(club) ? club : "", "", true), current:directory},
        {title:"Ranking", url:"/2027/radar/ranking"+(club && selectPosts(club).length?"?club="+club:""), current:scores},
      ].map(tab => <Link key={tab.title} to={tab.url} aria-current={tab.current ? "page" : undefined}
        className={"rounded-xl text-center text-sm font-semibold py-3 border " +
          (tab.current ? "bg-primary/10 border-primary text-primary" : "bg-card hover:border-primary/50")}>
        {tab.title}
      </Link>)}
    </nav>
    <div className="flex gap-2 flex-wrap mb-4">
      <ShareMarket key={view} bucket={scores?"ranking":directory?"sources":"radar"}
        path={"/2027/radar"+(scores?"/ranking":directory?"/fuentes":"")}
        title={(scores?"Aciertos de periodistas":directory?"Fuentes por equipo":"Radar de fichajes")+" · Liga 1 2027"}/>
    </div>
    {scores ? <MarketRanking club={club} /> : directory ? <Sources selected={radarTeams.includes(club) ? club : ""} /> : <>
    {!author && developments.filter(d=>!club || d.clubs.includes(club)).map(story=>
      <details className="panel px-4 mb-2" key={story.player}>
        <summary className="cursor-pointer py-3 text-sm font-semibold">{story.player} · {story.events.some(e=>e.label.includes("Desmentido"))?"Desmentido y novedades":story.events.at(-1)?.label}</summary>
        <History story={story} />
      </details>)}
    <div className="grid grid-cols-2 gap-2 my-4">
      <select className="min-w-0 text-sm bg-muted py-3 px-2 rounded-xl" aria-label="Filtrar por equipo" value={club} onChange={e => filter(e.target.value)}>
        <option value="">Todos los equipos</option>
        {clubs.filter(c => selectPosts(c.id).length).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select className="min-w-0 text-sm bg-muted py-3 px-2 rounded-xl" aria-label="Filtrar por cuenta" value={author} onChange={e => filter(club, e.target.value)}>
        <option value="">Todas las cuentas</option>
        {authors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <p className="text-sm text-muted-foreground">Cada resumen refleja lo publicado en esa fecha. Solo los clubes confirman sus fichajes. Al elegir «Ver mensaje aquí» se carga contenido de X.</p>
    <div className="flex items-center gap-4 my-3 text-sm">
      <span role="status">{results.length === 1 ? "1 publicación" : results.length + " publicaciones"}</span>
      {(club || author) && <button className="text-primary py-2" onClick={() => filter("")}>Limpiar filtros</button>}
    </div>
    <div className="grid gap-3">
      {results.map(post => <Report key={post.id} post={post} />)}
      {!results.length && <p>No hay publicaciones seleccionadas para esa combinación.</p>}
    </div>
    </>}
  </div>;
}
