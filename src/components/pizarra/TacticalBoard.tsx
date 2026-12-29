import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Download,
  Eraser,
  ExternalLink,
  Move,
  Pencil,
  Redo2,
  RotateCcw,
  Search,
  Share2,
  Shield,
  Shirt,
  Undo2,
  Users,
  X,
} from "lucide-react";
import { clubs } from "@/data/market2027.mjs";
import { initialTeams } from "@/data/teams";
import { getTeamLogo } from "@/data/teamLogos";
import {
  arrange,
  fresh,
  fromMatch,
  keyOf,
  replace,
  restore,
  roles,
  schemes,
  shape,
  type Board,
  type Player,
} from "./board";
import { elevens } from "./elevens";
import { imageFile } from "./lineup";
import { Pitch, type Tool } from "./Pitch";

import { boardKey, loadTeamDraft } from "./teamDraft";
import { useNavigate } from "react-router-dom";
import { measure } from "@/lib/measurement";
const colors = ["#f32249", "#ffffff", "#67c9ff", "#2341ad", "#ffbc28", "#262337", "#ff93be"];
const inks = ["#ffed62", "#ffffff", "#ff5165", "#62e5ff"];
const names = ["Rojo", "Blanco", "Celeste", "Azul", "Amarillo", "Negro", "Rosado"];
const teams = [...clubs, ...initialTeams.filter((t) => !clubs.some((c) => c.id === t.id))];
const teamColor = (id: string) =>
  initialTeams.find((t) => t.id === id)?.primaryColor || { man: "#153f96", usm: "#ffffff" }[id] || colors[0];
const logo = (id: string) => (id ? <img alt="" src={getTeamLogo(id) || undefined} /> : <Shield size={22} />);
function load(id: string) {
  try {
    const stored = localStorage.getItem(boardKey(id));
    if (id) return loadTeamDraft(id, stored);
    if (stored) return restore(stored);
    const favorite = localStorage.getItem("liga1calc:favorite");
    if (favorite && Object.hasOwn(elevens, favorite)) return fromMatch(favorite, elevens[favorite]);
  } catch {
    /* The board also works without browser storage. */
  }
  return id ? loadTeamDraft(id, null) : fresh();
}
function Diagram({ name }: { name: string }) {
  return (
    <svg width="62" height="46" viewBox="0 0 100 78" aria-hidden>
      {shape(name).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y * 0.78} r="5" fill="currentColor" />
      ))}
    </svg>
  );
}
function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="tb-sheet">
        <div className="tb-row tb-heading">
          <h2>{title}</h2>
          <button aria-label="Cerrar" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function IconButton({
  label,
  children,
  active,
  disabled,
  click,
}: {
  label: string;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  click: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={click}
    >
      {children}
    </button>
  );
}
type Panel = "bank" | "team" | "shape" | "edit" | "reset" | "export" | "color" | null;
const poses = ["Mover jugadores", "Dibujar flechas", "Dibujar a mano"];
export function TacticalBoard({ draftId = "" }: { draftId?: string }) {
  const [b, set] = useState(() => load(draftId));
  const navigate = useNavigate();
  const [past, history] = useState<Board[]>([]);
  const [future, forward] = useState<Board[]>([]);
  const [tool, mode] = useState<Tool>("move");
  const [ink, paint] = useState(inks[0]);
  const [panel, show] = useState<Panel>(null);
  const [slot, select] = useState(0);
  const [query, search] = useState("");
  const [incoming, choose] = useState<Player | null>(null);
  const [warning, warn] = useState("");
  const [saved, save] = useState(true);
  const [useBase, baseMode] = useState(true);
  const [preview, url] = useState("");
  const [file, output] = useState<File | null>(null);
  useEffect(() => {
    if (!file) return;
    const src = URL.createObjectURL(file);
    url(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  const field = useRef<SVGSVGElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(boardKey(draftId), JSON.stringify(b));
      save(true);
    } catch {
      save(false);
    }
  }, [b, draftId]);
  const team = teams.find((t) => t.id === b.team);
  const teamName = team?.name || "Mi once ideal";
  const base = elevens[b.team];
  const color = b.color || teamColor(b.team);
  const player = b.players[slot];
  const club = clubs.find((c) => c.id === b.team);
  const signings: Player[] = (club?.altas || []).filter((m) => m.announced).map((m) => ({ name: m.player }));
  const options = [...b.bench, ...signings].filter(
    (p, i, all) =>
      all.findIndex((q) => keyOf(q.name) === keyOf(p.name)) === i &&
      !b.players.some((q) => keyOf(q.name) === keyOf(p.name)),
  );
  const [tab, category] = useState<"starters" | "subs">("starters");
  function open(next: Panel) {
    warn("");
    search("");
    show(next);
  }
  function close() {
    open(null);
  }
  function commit(next: Board) {
    history((h) => [...h.slice(-39), b]);
    forward([]);
    set(next);
    choose(null);
    close();
  }
  function undo() {
    if (!past.length) return;
    forward([b, ...future]);
    set(past[past.length - 1]);
    history(past.slice(0, -1));
    choose(null);
  }
  function redo() {
    if (!future.length) return;
    history([...past, b]);
    set(future[0]);
    forward(future.slice(1));
    choose(null);
  }
  function edit(i: number) {
    if (incoming) {
      commit(replace(b, i, incoming));
      return;
    }
    select(i);
    open("edit");
  }
  function changeTeam(id: string) {
    choose(null);
    if (draftId) {
      close();
      if (id !== b.team) navigate("/pizarra?club=" + (id || "free"));
      return;
    }
    if (id !== b.team || (!useBase && b.source) || (id && useBase && !b.source))
      commit(useBase && elevens[id] ? fromMatch(id, elevens[id]) : fresh(b.formation, id));
    else close();
    category("starters");
    mode("move");
  }
  function add(p: Player) {
    if (b.hidden) commit({ ...b, hidden: false });
    choose(p);
    close();
    mode("move");
    field.current?.scrollIntoView({ block: "center" });
  }
  async function exportBoard() {
    output(null);
    url("");
    open("export");
    try {
      output(await imageFile(field.current!, teamName, b.formation, b.source));
    } catch {
      warn("No se pudo generar la imagen. Vuelve a intentarlo.");
    }
  }
  function download() {
    if (!file) return;
    const link = document.createElement("a");
    link.href = preview;
    link.download = file.name;
    link.click();
    measure("board_download");
  }
  function scheme(name: string) {
    return (
      <button key={name} onClick={() => commit(arrange(b, name))} aria-pressed={name === b.formation}>
        <Diagram name={name} />
        {name}
      </button>
    );
  }
  const presets = schemes.slice(0, 3);
  if (!presets.includes(b.formation)) presets[2] = b.formation;
  const help = b.hidden
    ? "Jugadores ocultos."
    : incoming
      ? "Entra " + incoming.name + ". Toca al que sale."
      : tool === "move"
        ? "Toca una camiseta para editarla o arrástrala para moverla."
        : tool === "pen"
          ? "Dibuja sobre la cancha. Vuelve a Mover para editar jugadores."
          : "Arrastra desde el inicio hasta el final de la flecha.";
  const swatches = (
    <div className="tb-colors">
      {[...new Set([teamColor(b.team), ...colors])].map((c) => (
        <button
          key={c}
          aria-label={"Camiseta " + (names[colors.indexOf(c)] || "del club")}
          aria-pressed={c === color}
          onClick={() => commit({ ...b, color: c === teamColor(b.team) ? "" : c })}
        >
          <span style={{ background: c }} />
        </button>
      ))}
    </div>
  );
  const selectTeam = (
    <button
      className="tb-select"
      title="Elegir equipo"
      onClick={() => {
        baseMode(b.team ? !!b.source : true);
        open("team");
      }}
    >
      {logo(b.team)}
      <span>{teamName}</span>
      <ChevronDown size={17} />
    </button>
  );
  const benchRows = (editing: boolean) => (
    <>
      {options.length > 5 && (
        <label className="tb-search">
          <Search size={16} />
          <input placeholder="Buscar jugador" value={query} onChange={(e) => search(e.target.value)} />
        </label>
      )}
      {!options.length && (
        <p className="tb-note">
          {team
            ? "Sin suplentes ni altas anunciadas disponibles."
            : "Elige un club para probar sus altas anunciadas de 2027."}
        </p>
      )}
      {options
        .filter((p) => keyOf(p.name).includes(keyOf(query)))
        .map((p) => (
          <button
            key={p.name}
            className="tb-person"
            draggable={!editing}
            onDragStart={(e) => e.dataTransfer.setData("text/bench", p.name)}
            onClick={() => (editing ? commit(replace(b, slot, p)) : add(p))}
          >
            <span>{p.number || "+"}</span>
            <strong>{p.name}</strong>
            {!b.bench.includes(p) && <small>Alta 2027</small>}
            <ChevronRight size={15} />
          </button>
        ))}
      {options.length > 0 && !options.some((p) => keyOf(p.name).includes(keyOf(query))) && (
        <p className="tb-note">Sin coincidencias.</p>
      )}
    </>
  );
  const tools = (
    <div className="tb-tools" role="group" aria-label="Herramientas">
      {(["move", "arrow", "pen"] as const).map((t, i) => (
        <IconButton
          key={t}
          label={poses[i]}
          active={tool === t}
          click={() => {
            mode(t);
            choose(null);
          }}
        >
          {i === 0 ? <Move /> : i === 1 ? <ArrowUpRight /> : <Pencil />}
        </IconButton>
      ))}
      <IconButton label="Color del trazo" click={() => open("color")}>
        <span style={{ background: ink }} />
      </IconButton>
      <IconButton
        label={b.ball ? "Quitar balón" : "Añadir balón"}
        active={!!b.ball}
        click={() => {
          mode("move");
          commit({ ...b, ball: b.ball ? undefined : { x: 62, y: 50 } });
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8L16 11 14.5 15H9.5L8 11Z" fill="currentColor" />
          <path d="M12 8V3M16 11L21 9M14.5 15L17 20M9.5 15L7 20M8 11L3 9" />
        </svg>
      </IconButton>
      <i />
      <IconButton label="Deshacer" disabled={!past.length} click={undo}>
        <Undo2 />
      </IconButton>
      <IconButton label="Rehacer" disabled={!future.length} click={redo}>
        <Redo2 />
      </IconButton>
      <IconButton label="Borrar dibujos" disabled={!b.marks.length} click={() => commit({ ...b, marks: [] })}>
        <Eraser />
      </IconButton>
    </div>
  );
  const loadTeam = base && (
    <div className="tb-ref">
      {b.source ? (
        <a href={base.source} target="_blank" rel="noopener noreferrer">
          Base 2026 · {base.match}
          <ExternalLink size={14} />
        </a>
      ) : (
        <button onClick={() => commit(draftId ? loadTeamDraft(b.team, null) : fromMatch(b.team, base))}>
          Usar once de 2026 <ChevronRight size={15} />
        </button>
      )}
      {options.length > 0 && (
        <button onClick={() => open("bank")}>
          Banca y altas ({options.length})<ChevronRight size={15} />
        </button>
      )}
    </div>
  );
  return (
    <main className="tb">
      <div className="tb-row tb-top">
        <h1>Pizarra táctica</h1>
        <span className="tb-saved" role="status">
          {saved ? (
            <>
              <CircleCheck size={15} />
              Guardado en este dispositivo
            </>
          ) : (
            "Sin guardar"
          )}
        </span>
        <button className="tb-secondary" onClick={() => open("reset")} aria-label="Reiniciar">
          <RotateCcw size={18} />
          <span>Reiniciar</span>
        </button>
        <button className="tb-primary" onClick={exportBoard}>
          <Share2 size={18} />
          Compartir
        </button>
      </div>
      {!saved && (
        <p role="alert">El navegador no pudo guardar los cambios. Descarga tu imagen antes de salir.</p>
      )}
      <div className="tb-space">
        <div className="tb-mobile">
          {selectTeam}
          <button className="tb-select" onClick={() => open("shape")}>
            <Diagram name={b.formation} />
            {b.formation}
            <ChevronDown size={16} />
          </button>
        </div>
        {b.source && base && (
          <a className="tb-mobile-source" href={base.source} target="_blank" rel="noopener noreferrer">
            Base 2026 · {base.match}
            <ExternalLink size={13} />
          </a>
        )}
        {tools}
        <div className="tb-stage">
          <Pitch
            {...{ field, ink, tool, color, edit, commit }}
            board={b}
            substitute={(i, name) => {
              const p = options.find((p) => p.name === name);
              if (p) commit(replace(b, i, p));
            }}
          />
        </div>
        <div className="tb-help" aria-live="polite">
          {help}
          {b.hidden && <button onClick={() => commit({ ...b, hidden: false })}>Mostrar once</button>}
          {incoming && <button onClick={() => choose(null)}>Cancelar</button>}
        </div>
        <aside>
          <section className="tb-box tb-settings">
            <div className="tb-team">
              <h2>Equipo</h2>
              {selectTeam}
            </div>
            {loadTeam}
            <div className="tb-form">
              <div className="tb-row">
                <h2>Formación</h2>
                <button onClick={() => open("shape")}>
                  Ver todas <ChevronRight size={16} />
                </button>
              </div>
              <div className="tb-presets">{presets.map(scheme)}</div>
            </div>
            <div className="tb-jersey">
              <h2>
                <Shirt size={17} />
                Camiseta
              </h2>
              {swatches}
            </div>
          </section>
          <section className="tb-box tb-list">
            <div className="tb-row">
              <h2>
                <Users size={18} />
                Plantel
              </h2>
              <span>{b.source || "Personalizado"}</span>
            </div>
            <div className="tb-tabs">
              <button
                aria-pressed={tab === "starters"}
                onClick={() => {
                  category("starters");
                  search("");
                }}
              >
                Titulares · 11
              </button>
              <button aria-pressed={tab === "subs"} onClick={() => category("subs")}>
                Banca y altas · {options.length}
              </button>
            </div>
            <div className="tb-scroll custom-scrollbar">
              {tab === "starters"
                ? b.players.map((p, i) => (
                    <button key={i} className="tb-person" onClick={() => edit(i)}>
                      <span>{p.number || "–"}</span>
                      <strong>{p.name || roles[p.role]}</strong>
                      <small>{p.role}</small>
                      <Pencil size={14} />
                    </button>
                  ))
                : benchRows(false)}
            </div>
          </section>
        </aside>
      </div>
      {panel && (
        <Sheet
          title={
            {
              team: "Elige tu equipo",
              shape: "Formación",
              edit: "Editar jugador",
              reset: "Reiniciar pizarra",
              export: "Comparte tu once",
              color: "Color del trazo",
              bank: "Banca y altas",
            }[panel]
          }
          close={close}
        >
          {panel === "team" && (
            <>
              {draftId ? (
                <p className="tb-note">
                  Cada equipo tiene su propio borrador. Al cambiar, retomas el último once guardado. Usa
                  Reiniciar para empezar de cero.
                </p>
              ) : (
                <>
                  <div className="tb-tabs">
                    <button aria-pressed={useBase} onClick={() => baseMode(true)}>
                      Once de 2026
                    </button>
                    <button aria-pressed={!useBase} onClick={() => baseMode(false)}>
                      Desde cero
                    </button>
                  </div>
                  <p className="tb-note">
                    {useBase
                      ? "Titulares de un partido de 2026 con posiciones sugeridas. Prueba las altas de 2027 tocando una camiseta."
                      : "Empieza con los colores del club y pon tú los nombres."}{" "}
                    Puedes deshacer el cambio.
                  </p>
                </>
              )}
              <label className="tb-search">
                <Search size={18} />
                <input placeholder="Buscar equipo" value={query} onChange={(e) => search(e.target.value)} />
              </label>
              {!["Mi once ideal", ...teams.map((t) => t.name)].some((t) =>
                keyOf(t).includes(keyOf(query)),
              ) && <p className="tb-note">No encontramos ese equipo.</p>}
              <div className="tb-clubs">
                {[{ id: "", name: "Mi once ideal" }, ...teams]
                  .filter((t) => keyOf(t.name).includes(keyOf(query)))
                  .map((t) => (
                    <button key={t.id} onClick={() => changeTeam(t.id)} aria-pressed={t.id === b.team}>
                      {logo(t.id)}
                      {t.name}
                      {!clubs.some((c) => c.id === t.id) && t.id && <small>2026</small>}
                      {t.id === b.team && <Check size={16} />}
                    </button>
                  ))}
              </div>
            </>
          )}
          {panel === "shape" && (
            <>
              <p className="tb-note">Reordena a los once sin perder nombres ni dorsales.</p>
              <div className="tb-presets">{schemes.map(scheme)}</div>
            </>
          )}
          {panel === "edit" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  const name = String(form.get("name")).trim(),
                    number = Number(form.get("number")) || undefined;
                  if (name && b.players.some((p, i) => i !== slot && keyOf(p.name) === keyOf(name))) {
                    warn("Ese jugador ya está en la cancha.");
                    return;
                  }
                  const next = {
                    ...b,
                    hidden: false,
                    bench: b.bench.filter((q) => !name || keyOf(q.name) !== keyOf(name)),
                    players: b.players.map((p, i) =>
                      i === slot
                        ? { ...p, name, number }
                        : number && p.number === number
                          ? { ...p, number: player.number }
                          : p,
                    ),
                  };
                  commit(next);
                }}
              >
                <div className="tb-inputs">
                  <label>
                    Nombre o apodo
                    <input
                      name="name"
                      autoComplete="off"
                      maxLength={38}
                      defaultValue={player.name}
                      placeholder={roles[player.role]}
                    />
                  </label>
                  <label>
                    Dorsal
                    <input
                      name="number"
                      type="number"
                      min="1"
                      max="99"
                      inputMode="numeric"
                      defaultValue={player.number}
                    />
                  </label>
                </div>
                <p className="tb-note">Si el dorsal está ocupado, se intercambian los números.</p>
                <div className="tb-row">
                  {player.name && (
                    <button
                      type="button"
                      className="tb-secondary"
                      onClick={() => commit(replace(b, slot, { name: "" }))}
                    >
                      A la banca
                    </button>
                  )}
                  <button className="tb-primary" type="submit">
                    <Check size={18} />
                    Guardar
                  </button>
                </div>
              </form>
              {!!options.length && (
                <>
                  <h2>Sustituir por</h2>
                  {signings.length > 0 && (
                    <p className="tb-note">
                      Las altas de 2027 heredan el dorsal que estás usando. Puedes cambiarlo después.
                    </p>
                  )}
                  {benchRows(true)}
                </>
              )}
            </>
          )}
          {panel === "color" && (
            <div className="tb-colors">
              {inks.map((c, i) => (
                <button
                  key={c}
                  aria-pressed={ink === c}
                  aria-label={["Amarillo", "Blanco", "Coral", "Celeste"][i]}
                  onClick={() => {
                    paint(c);
                    if (tool === "move") mode("arrow");
                    close();
                  }}
                >
                  <span style={{ background: c }} />
                </button>
              ))}
            </div>
          )}
          {panel === "reset" && (
            <>
              <button
                className="tb-secondary"
                onClick={() => {
                  mode(b.hidden ? "move" : "pen");
                  commit({ ...b, hidden: !b.hidden });
                }}
              >
                {b.hidden ? "Mostrar once" : "Ocultar jugadores para dibujar"}
              </button>
              <button className="tb-secondary" onClick={() => commit(arrange(b, b.formation))}>
                Reordenar a los titulares
              </button>
              <button
                className="tb-secondary"
                onClick={() =>
                  commit({
                    ...fresh(b.formation, b.team),
                    color: b.color,
                    bench: [
                      ...b.players.filter((p) => p.name).map(({ name, number }) => ({ name, number })),
                      ...b.bench,
                    ],
                  })
                }
              >
                Pasar a todos a la banca y borrar dibujos
              </button>
              {draftId && base && (
                <button className="tb-secondary" onClick={() => commit(loadTeamDraft(b.team, null))}>
                  Volver al once de referencia
                </button>
              )}
              <button
                className="tb-primary"
                onClick={() => {
                  mode("move");
                  category("starters");
                  commit(fresh("4-3-3", draftId ? b.team : ""));
                }}
              >
                Empezar de cero
              </button>
            </>
          )}
          {panel === "bank" && (
            <>
              <p className="tb-note">
                Elige a un jugador y toca la camiseta que quieres reemplazar. Las altas de 2027 llevan el
                dorsal de la posición hasta que lo edites.
              </p>
              {benchRows(false)}
            </>
          )}
          {panel === "export" && (
            <>
              {file && preview && (
                <img className="tb-preview" src={preview} alt={"Vista previa de " + teamName} />
              )}
              <p className="tb-note">
                {teamName} · {b.formation} · PNG de 1200 × 1590
              </p>
              {!file && !warning && <p role="status">Preparando imagen…</p>}
              {file && navigator.canShare?.({ files: [file] }) && (
                <button
                  className="tb-primary"
                  onClick={async () => {
                    try {
                      await navigator.share({ files: [file], title: teamName });
                      measure("board_share");
                    } catch (e) {
                      if ((e as Error).name !== "AbortError")
                        warn("No se pudo compartir. Puedes descargar la imagen.");
                    }
                  }}
                >
                  <Share2 size={18} />
                  Compartir imagen
                </button>
              )}
              {file && preview && (
                <button className="tb-secondary" onClick={download}>
                  <Download size={18} />
                  Descargar PNG
                </button>
              )}
            </>
          )}
          {warning && <p role="alert">{warning}</p>}
        </Sheet>
      )}
    </main>
  );
}
