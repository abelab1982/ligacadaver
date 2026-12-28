import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { clubs, marketPath } from "@/data/market2027.mjs";
import { posts, forMove, selectPosts } from "@/data/xPosts2027.mjs";

type Post = typeof posts[number];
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
      <button type="button" className="action" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Ocultar mensaje" : "Ver mensaje aquí"}
      </button>
      <a className="inline-flex items-center py-3 gap-1" href={post.url} target="_blank" rel="noopener noreferrer">Abrir en X <ArrowUpRight size={14}/></a>
      <a className="underline underline-offset-4 py-3 text-muted-foreground" href={post.article} target="_blank" rel="noopener noreferrer">Ver nota</a>
    </div>
    {open && <EmbeddedPost id={post.id} />}
  </article>;
}

export function MovePosts({ club, player, category }: {club: string; player: string; category: string}) {
  const matches = forMove(club, category, player);
  if (!matches.length) return null;
  return <details className="mt-2 bg-muted/40 rounded-xl px-3 group">
    <summary className="flex items-center justify-between cursor-pointer py-3 text-sm font-semibold">
      {matches.length === 1 ? "1 publicación en X" : matches.length + " publicaciones en X"}
      <ChevronDown className="group-open:rotate-180" size={16} />
    </summary>
    {matches.map(post => <Report key={post.id} post={post} compact />)}
  </details>;
}

const authors = [...new Map(posts.map(p => [p.handle, p.author] as const)).entries()];
export default function XMarket() {
  const [club, setClub] = useState("");
  const [author, setAuthor] = useState("");
  const results = selectPosts(club,author);
  return <div className="mx-auto max-w-2xl">
    <Link to="/2027?ver=voceados" className="action mb-4"><ArrowLeft size={16} /> Volver al mercado</Link>
    <section className="market-hero">
      <div className="pitch" aria-hidden><div /></div>
      <div className="relative">
        <p className="kicker">Liga 1 Perú · 2027</p>
        <h1 className="text-3xl font-extrabold tracking-tight my-2">El mercado en X</h1>
        <p className="text-sm text-slate-200">Selección de publicaciones públicas · Diciembre de 2026</p>
      </div>
    </section>
    <div className="grid grid-cols-2 gap-2 my-4">
      <select className="min-w-0 text-sm bg-muted py-3 px-2 rounded-xl" aria-label="Filtrar por equipo" value={club} onChange={e => setClub(e.target.value)}>
        <option value="">Todos los equipos</option>
        {clubs.filter(c => selectPosts(c.id).length).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select className="min-w-0 text-sm bg-muted py-3 px-2 rounded-xl" aria-label="Filtrar por cuenta" value={author} onChange={e => setAuthor(e.target.value)}>
        <option value="">Todas las cuentas</option>
        {authors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <p className="text-sm text-muted-foreground">Cada resumen refleja lo publicado en esa fecha. Solo los clubes confirman sus fichajes. Al elegir «Ver mensaje aquí» se carga contenido de X.</p>
    <div className="flex items-center gap-4 my-3 text-sm">
      <span role="status">{results.length === 1 ? "1 publicación" : results.length + " publicaciones"}</span>
      {(club || author) && <button className="text-primary py-2" onClick={() => {setClub(""); setAuthor("");}}>Limpiar filtros</button>}
    </div>
    <div className="grid gap-3">
      {results.map(post => <Report key={post.id} post={post} />)}
      {!results.length && <p>No hay publicaciones seleccionadas para esa combinación.</p>}
    </div>
  </div>;
}
