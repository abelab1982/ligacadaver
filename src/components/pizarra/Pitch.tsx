import { useEffect, useRef, useState, type RefObject, type PointerEvent } from "react";
import { clamp, exchange, roles, type Point, type Board, type Mark } from "./board";

export type Tool = "move" | "pen" | "arrow";
type Props = {
  board: Board;
  ink: string;
  color: string;
  tool: Tool;
  field: RefObject<SVGSVGElement>;
  commit: (b: Board) => void;
  edit: (i: number) => void;
  substitute: (i: number, name: string) => void;
};
const W = 600,
  H = 730;
const kit =
  "M-11 -33 Q0 -25 11 -33 L26 -28 38 -10 25 -2 20 -9 21 25 Q0 29 -21 25 L-20 -9 -25 -2 -38 -10 -26 -28Z";
const xy = (p: Point) => [(p.x * W) / 100, (p.y * H) / 100];
const translate = (p: Point) => "translate(" + xy(p).join(" ") + ")";
const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * 6, (a.y - b.y) * 7.3);
function near(b: Board, p: Point, skip = -1) {
  return b.players.findIndex((q, i) => i !== skip && distance(p, q) < 43);
}
function Grass() {
  return (
    <>
      <defs>
        <radialGradient id="pitchTurf" r="73%">
          <stop stopColor="#219564" />
          <stop offset=".65" stopColor="#107854" />
          <stop offset="1" stopColor="#094035" />
        </radialGradient>
        <pattern id="pitchStripe" width="600" height="104.286" patternUnits="userSpaceOnUse">
          <rect width="600" height="52.143" fill="#00372d" opacity=".18" />
        </pattern>
        <filter id="pitchNoise">
          <feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <pattern id="pitchTexture" width="130" height="130" patternUnits="userSpaceOnUse">
          <rect width="130" height="130" filter="url(#pitchNoise)" opacity=".19" />
        </pattern>
        <pattern id="pitchNet" patternUnits="userSpaceOnUse" width="5" height="5">
          <path d="M0 5V0H5" fill="none" stroke="white" opacity=".6" />
        </pattern>
        <linearGradient id="kitLight" x1="0" x2=".3" y2="1">
          <stop stopColor="white" stopOpacity=".35" />
          <stop offset=".42" stopColor="white" stopOpacity="0" />
          <stop offset=".92" stopColor="#061224" stopOpacity=".13" />
          <stop offset="1" stopColor="#061224" stopOpacity=".38" />
        </linearGradient>
        <clipPath id="kitCut">
          <path d={kit} />
        </clipPath>
        <g id="pitchBox" strokeWidth="2" stroke="#edfff7" fill="none">
          <path d="M140 22V135H460V22M226 22V63H374V22M245 135 Q300 195 355 135" />
          <circle cx="300" cy="103" r="3" fill="white" />
          <path d="M22 37Q37 37 37 22M563 22Q563 37 578 37" />
          <rect x="253" y="6" width="94" height="16" rx="2" fill="url(#pitchNet)" />
        </g>
      </defs>
      <rect width={W} height={H} fill="url(#pitchTurf)" />
      <rect width={W} height={H} fill="url(#pitchStripe)" />
      <rect width={W} height={H} fill="url(#pitchTexture)" />
      <g opacity=".56">
        <g stroke="#edfff7" strokeWidth="2" fill="none">
          <rect x="22" y="22" width="556" height="686" />
          <path d="M22 365H578" />
          <circle cx="300" cy="365" r="74" />
          <circle cx="300" cy="365" r="3" fill="white" />
        </g>
        <use href="#pitchBox" />
        <use href="#pitchBox" transform="rotate(180 300 365)" />
      </g>
    </>
  );
}
function Shirt({ color, team, number }: { color: string; team: string; number?: number }) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const light = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 > 152;
  const ink = light ? "#11192c" : "#ffffff";
  return (
    <>
      <path d={kit} transform="translate(0 4)" fill="#042c24" opacity=".6" />
      <path d={kit} fill={color} stroke="#ffffffc4" strokeWidth="1.4" strokeLinejoin="round" />
      <g clipPath="url(#kitCut)">
        {team === "ali" && <path d="M-15 -34V30 M15 -34V30" stroke="white" strokeWidth="9" />}
        {team === "mel" && <path d="M0 -34H40V28H0Z" fill="#171923" />}
        {team === "man" && <path d="M-22 25L25 -32" stroke="white" strokeWidth="12" />}
        <path
          d="M-30 -26L-12 -33 M30 -26L12 -33 M-38 -13L-24 -5 M38 -13L24 -5"
          stroke={ink}
          strokeWidth="3"
          opacity=".9"
        />
        <path d="M-21 28L-20 -24L-13 18L-6 28M21 28L20 -24L13 18L6 28" fill="#061526" opacity=".13" />
        <path d={kit} fill="url(#kitLight)" />
      </g>
      <path d="M-11 -33 Q0 -14 11 -33 Q0 -27 -11 -33" fill="#0a2230" stroke={ink} strokeWidth="1.6" />
      <text
        textAnchor="middle"
        y="13"
        fontSize="31"
        fontWeight="900"
        fill={ink}
        stroke={color}
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        {number || "–"}
      </text>
    </>
  );
}
function Drawing({ mark }: { mark: Mark }) {
  const { color, points, type } = mark;
  const [x, y] = xy(points[0]),
    [u, v] = xy(points[points.length - 1]);
  return (
    <g
      pointerEvents="none"
      stroke={color}
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === "pen" ? (
        <polyline points={points.map((p) => xy(p).join(",")).join(" ")} />
      ) : (
        <>
          <path d={`M${x} ${y}L${u} ${v}`} />
          <path
            transform={`translate(${u} ${v}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})`}
            d="M-18 -10L0 0 -18 10"
          />
        </>
      )}
    </g>
  );
}
type Drag = {
  id: number;
  index: number;
  start: Point;
  rect: DOMRect;
  active: boolean;
  mark?: Mark;
  next: Board;
};
function coord(e: { clientX: number; clientY: number }, rect: DOMRect) {
  return {
    x: clamp(((e.clientX - rect.left) * 100) / rect.width, 0, 100),
    y: clamp(((e.clientY - rect.top) * 100) / rect.height, 0, 100),
  };
}
export function Pitch({ board, ink, tool, color, commit, edit, field, substitute }: Props) {
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<Board | null>(null);
  const [over, setOver] = useState(-1);
  const b = preview || board;
  // SVG groups do not consistently honor touch-action. Keep the grass scrollable.
  useEffect(() => {
    const el = field.current!;
    function touch(e: TouchEvent) {
      if (e.cancelable && e.touches.length === 1 && (e.target as Element).closest("[data-slot]"))
        e.preventDefault();
    }
    el.addEventListener("touchstart", touch, { passive: false });
    return () => el.removeEventListener("touchstart", touch);
  }, [field]);
  function start(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    const index = Number((e.target as Element).closest("[data-slot]")?.getAttribute("data-slot") ?? -1);
    if (tool === "move" && index === -1) return;
    const rect = e.currentTarget.getBoundingClientRect(),
      p = coord(e, rect);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      index,
      rect,
      start: p,
      active: false,
      next: board,
      mark: tool === "move" ? undefined : { color: ink, type: tool, points: [p] },
    };
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const p = coord(e, d.rect);
    if (!d.active && distance(d.start, p) < 7) return;
    d.active = true;
    if (d.mark) {
      d.mark = { ...d.mark, points: d.mark.type === "arrow" ? [d.start, p] : [...d.mark.points, p] };
      d.next = { ...board, marks: [...board.marks, d.mark] };
    } else {
      const item = d.index === -2 ? board.ball! : board.players[d.index];
      const ball = d.index === -2,
        margin = ball ? 4 : 10;
      const pos = {
        x: clamp(item.x + p.x - d.start.x, margin, 100 - margin),
        y: clamp(item.y + p.y - d.start.y, ball ? 4 : 7, ball ? 96 : 91),
      };
      d.next = ball
        ? { ...board, ball: pos }
        : { ...board, players: board.players.map((q, i) => (i === d.index ? { ...q, ...pos } : q)) };
      if (!ball) setOver(near(board, pos, d.index));
    }
    setPreview(d.next);
  }
  function cancel() {
    drag.current = null;
    setPreview(null);
    setOver(-1);
  }
  function end(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    move(e);
    cancel();
    if (!d.active) {
      if (!d.mark && d.index >= 0) edit(d.index);
      return;
    }
    const swap = d.index >= 0 && !d.mark ? near(board, d.next.players[d.index], d.index) : -1;
    commit(swap >= 0 ? exchange(board, d.index, swap) : d.next);
  }
  return (
    <svg
      ref={field}
      viewBox="0 0 600 730"
      aria-label="Cancha de fútbol"
      className="tb-field"
      data-mode={tool}
      fontFamily="Arial, sans-serif"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("text/bench")) e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        const p = coord(e, e.currentTarget.getBoundingClientRect());
        const i = near(board, p);
        if (i >= 0) substitute(i, e.dataTransfer.getData("text/bench"));
      }}
    >
      <Grass />
      {!b.hidden &&
        b.players.map((p, i) => {
          const name = (p.name.length <= 12 ? p.name : p.name.trim().split(/\s+/).pop()) || roles[p.role];
          const label = name.length > 12 ? name.slice(0, 11) + "…" : name;
          const width = Math.min(111, Math.max(68, label.length * 10 + 19));
          const x = clamp(p.x * 6, width / 2 + 4, 596 - width / 2) - p.x * 6;
          return (
            <g
              key={i}
              transform={translate(p)}
              data-slot={i}
              role="button"
              tabIndex={tool === "move" ? 0 : -1}
              aria-label={`Editar ${p.name || roles[p.role]}, dorsal ${p.number || "sin asignar"}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  edit(i);
                }
              }}
              onClick={(e) => {
                if (e.detail === 0 && tool === "move") edit(i);
              }}
            >
              <rect x="-41" y="-39" width="82" height="97" fill="transparent" />
              <circle
                className="tb-ring"
                r="43"
                stroke="#fff"
                strokeWidth="3"
                fill="#ffffff22"
                opacity={over === i ? 1 : 0}
              />
              <Shirt
                color={i === 0 ? "#ffca47" : color}
                team={i === 0 || b.color ? "" : b.team}
                number={p.number}
              />
              <g transform={`translate(${x},33)`}>
                <rect x={-width / 2} width={width} height="27" rx="6" fill="#041a1c" opacity=".88" />
                <text
                  fill="#fff"
                  fontSize={label.length > 10 ? 15 : label.length > 9 ? 16 : 18}
                  fontWeight="700"
                  textAnchor="middle"
                  y="19"
                  textLength={label.length >= 10 ? 99 : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {label}
                </text>
              </g>
            </g>
          );
        })}
      {b.marks.map((m, i) => (
        <Drawing key={i} mark={m} />
      ))}
      {b.ball && (
        <g data-slot="-2" transform={translate(b.ball)}>
          <circle r="35" fill="transparent" />
          <circle r="19" fill="white" stroke="#182131" strokeWidth="2" />
          <path
            d="M0 -8L8 -2 5 7H-5L-8 -2Z M-5 -18H5L0 -14Z M18 -8L19 1 14 -4Z M8 17L14 12 8 12Z M-8 17L-14 12 -8 12Z M-18 -8L-19 1 -14 -4Z"
            fill="#182131"
          />
          <path
            d="M0 -8V-16 M7 -2L15 -4 M5 6L10 14 M-5 6L-10 14 M-7 -2L-15 -4"
            stroke="#182131"
            strokeWidth="1.6"
          />
        </g>
      )}
    </svg>
  );
}
