import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Radar,
  Shirt,
  Star,
  Users,
  X,
} from "lucide-react";
import { clubs, categories, marketPath } from "@/data/market2027.mjs";
import { selectPosts, radarTeams } from "@/data/xPosts2027.mjs";
import { getTeamLogo } from "@/data/teamLogos";
import { ready, season } from "@/data/season2027.mjs";
import { highlights, newsFeed, newsKey, previousVisit, snapshot, nextMatches } from "@/lib/marketNews.mjs";
import { measure } from "@/lib/measurement";
import { teamDraft } from "./pizarra/teamDraft";
import "./MarketHome.css";

type Club = (typeof clubs)[number];
type Story = ReturnType<typeof newsFeed>[number];
const posts = selectPosts();
const date = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "America/Lima" });
const time = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Lima",
});
// Keep the same comparison when switching teams or returning from a club page.
let baseline: ReturnType<typeof previousVisit> | undefined;
function start() {
  if (baseline === undefined) {
    try {
      baseline = previousVisit(localStorage);
    } catch {
      baseline = null;
    }
  }
  return baseline;
}

function Sheet({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="fan-dialog"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="Cerrar" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function TeamHero({ club, style, choose }: { club: Club; style: CSSProperties; choose: () => void }) {
  const [open, setOpen] = useState(false);
  const draft = teamDraft(club.id);
  const games = nextMatches(season, ready, club.id);
  const board = "/pizarra?club=" + club.id;
  return (
    <section className="fan-hero" style={style}>
      <div className="market-wrap">
        <div className="fan-name">
          <img src={getTeamLogo(club.id)} alt="" />
          <div>
            <div className="fan-tools">
              <Star size={14} fill="currentColor" />
              Mi equipo · 2027 <button onClick={choose}>Cambiar</button>
            </div>
            <h1>
              <Link to={marketPath(club)}>{club.name}</Link>
            </h1>
          </div>
        </div>
        <div className="fan-counts">
          {(Object.keys(categories) as (keyof typeof categories)[]).map((k) => (
            <Link data-move={k} key={k} to={marketPath(club) + "?ver=" + k}>
              <b>{club[k].length}</b>
              {categories[k]}
              <ChevronRight size={15} />
            </Link>
          ))}
        </div>
        <div className="fan-actions">
          <Link to={board}>
            <Shirt size={17} />
            Armar mi once
          </Link>
          {draft && (
            <button
              onClick={() => {
                setOpen(true);
                measure("squad_open");
              }}
            >
              <Users size={17} />
              Plantel provisional
            </button>
          )}
        </div>
        <div className="fan-games">
          <CalendarDays size={15} />
          {games.length
            ? games.map((g) => (
                <span key={g.id}>
                  {g.stage} · Fecha {g.round} · {g.home} vs. {g.away}
                </span>
              ))
            : ready
              ? "Sin partidos pendientes en el fixture publicado"
              : "Fixture 2027 pendiente de publicación"}
        </div>
      </div>
      {open && draft && (
        <Sheet title="Plantel provisional" close={() => setOpen(false)}>
          <div className="fan-roster">
            <h3>{club.name} · 2027</h3>
            <p>Referencia parcial para armar tu once. El club aún puede hacer cambios.</p>
            <h4>Altas anunciadas ({draft.signings.length})</h4>
            {!draft.signings.length && <p>Aún no tenemos altas con anuncio verificado.</p>}
            {draft.signings.map((m) => (
              <a
                key={m.player}
                href={m.officialPost?.url || m.source.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => measure("source_open")}
              >
                {m.player}
                <ArrowUpRight size={16} />
              </a>
            ))}
            <h4>Once de referencia de 2026</h4>
            <a
              href={draft.base.source}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => measure("source_open")}
            >
              {draft.base.match}
              <ArrowUpRight size={16} />
            </a>
            <p>
              Haber sido titular en ese partido no confirma continuidad. Al crear tu once dejamos vacantes las
              bajas anunciadas que pudimos identificar.
            </p>
            {draft.rows.map((p, i) => (
              <div key={i}>
                <span>
                  {p.role} · {p.name}
                </span>
                {p.exit && (
                  <small data-move={p.exit.announced ? "bajas" : "voceados"}>
                    {p.exit.announced ? "Baja anunciada" : "Salida reportada"}
                  </small>
                )}
              </div>
            ))}
            <Link to={marketPath(club) + "?ver=bajas"}>
              Ver todas las bajas
              <ArrowRight size={16} />
            </Link>
            <Link to={board}>
              Armar mi once
              <Shirt size={17} />
            </Link>
          </div>
        </Sheet>
      )}
    </section>
  );
}

const labels: Record<string, string> = { altas: "Alta", bajas: "Baja", voceados: "Voceado" };
function Headline({ item: n, full = false }: { item: Story; full?: boolean }) {
  return (
    <>
      <div className="fan-meta">
        <img src={getTeamLogo(n.club.id)} alt="" />
        <strong>{n.club.name}</strong>
        {n.fresh && <b>Nuevo</b>}
        {n.date && !full && <time dateTime={n.date}>{date.format(new Date(n.date))}</time>}
      </div>
      <div className="fan-player">{n.player}</div>
      <p>{n.detail}</p>
      <div className="fan-credit">
        <b data-move={n.category}>{labels[n.category]}</b>
        <span>{n.status}</span>
        {!full && <ChevronRight size={16} />}
      </div>
    </>
  );
}
function StoryDetail({ item: n }: { item: Story }) {
  return (
    <article className="fan-detail">
      <Headline item={n} full />
      {n.date && <time dateTime={n.date}>{time.format(new Date(n.date))} · Lima</time>}
      <div>
        <a href={n.url} target="_blank" rel="noopener noreferrer" onClick={() => measure("source_open")}>
          {n.source}
          <ArrowUpRight size={15} />
        </a>
        {n.article && (
          <a
            href={n.article}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => measure("source_open")}
          >
            Ver nota
            <ArrowUpRight size={15} />
          </a>
        )}
        <Link to={marketPath(n.club) + "?ver=" + n.category}>
          Ficha del club
          <ChevronRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export function Latest({ club }: { club?: Club }) {
  const [previous] = useState(start);
  const [global, setGlobal] = useState(false);
  const [modal, show] = useState<Story | "all" | null>(null);
  const [freshOnly, filter] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(newsKey, JSON.stringify(snapshot(clubs, posts)));
    } catch {
      /* Storage is optional. */
    }
  }, []);
  const id = global ? "" : club?.id || "";
  const items = newsFeed(clubs, posts, previous, id);
  const count = items.filter((n) => n.fresh).length;
  const leagueCount = id ? newsFeed(clubs, posts, previous).filter((n) => n.fresh).length : 0;
  const hasPosts = !!selectPosts(id).length;
  const title = hasPosts || count ? "Últimas novedades" : "Resumen del mercado";
  const radar = hasPosts
    ? "/2027/radar" + (id ? "?club=" + id : "")
    : "/2027/radar/fuentes" + (radarTeams.includes(id) ? "?club=" + id : "");
  function open(item: Story | "all") {
    filter(false);
    show(item);
    measure("news_open");
  }
  return (
    <section className="fan-news" aria-label={title}>
      <div className="fan-top">
        <h2>{title}</h2>
        {club && (
          <div className="fan-switch">
            <button aria-pressed={!global} onClick={() => setGlobal(false)}>
              Mi equipo
            </button>
            <button aria-pressed={global} onClick={() => setGlobal(true)}>
              Liga 1
              {leagueCount > count && (
                <span className="text-emerald-300">
                  {" "}
                  · {leagueCount} {leagueCount === 1 ? "nueva" : "nuevas"}
                </span>
              )}
            </button>
          </div>
        )}
        {items.length > 0 && (
          <button className="fan-more" onClick={() => open("all")}>
            Ver todas
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {count > 0 && (
        <button
          className="fan-new"
          onClick={() => {
            open("all");
            filter(true);
          }}
        >
          {count === 1 ? "1 novedad" : count + " novedades"} desde tu última visita
          <ChevronRight size={16} />
        </button>
      )}
      {!hasPosts && (
        <p className="fan-empty">
          Sin publicaciones de X revisadas para este club. Mostramos los movimientos registrados.
        </p>
      )}
      {!items.length && <p className="fan-empty">Todavía no hay movimientos registrados.</p>}
      <div className="fan-strip" key={id}>
        {highlights(items).map((n) => (
          <button key={n.key} className="fan-story panel" onClick={() => open(n)}>
            <Headline item={n} />
          </button>
        ))}
      </div>
      {club && (
        <Link className="fan-radar" to={radar}>
          <Radar size={16} />
          {!hasPosts
            ? "Explorar fuentes del Radar"
            : id
              ? "Ver a " + club.name + " en el Radar de X"
              : "Ver el Radar de X"}
          <ChevronRight size={15} />
        </Link>
      )}
      {modal && (
        <Sheet title={modal === "all" ? title : "Detalle del movimiento"} close={() => show(null)}>
          {modal === "all" && count > 0 && (
            <button className="fan-new" aria-pressed={freshOnly} onClick={() => filter(!freshOnly)}>
              {freshOnly ? "Mostrar todas" : "Solo desde tu última visita (" + count + ")"}
            </button>
          )}
          {(modal === "all" ? items.filter((n) => !freshOnly || n.fresh) : [modal]).map((n) => (
            <StoryDetail key={n.key} item={n} />
          ))}
        </Sheet>
      )}
    </section>
  );
}
