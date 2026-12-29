import { useRef, useState, useImperativeHandle, type Ref } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Star, X } from "lucide-react";
import { clubs, marketPath } from "@/data/market2027.mjs";
import { getTeamLogo } from "@/data/teamLogos";

const destinations = [
  ["/", "Mercado"], ["/2027/radar", "Radar de X"], ["/historico/2026", "Histórico"],
  ["/goleadores", "Goleadores"], ["/pizarra", "Pizarra"],
];

export function MarketHeader({ favorite, save, picker }: { picker?: Ref<() => void>; favorite: string; save: (id: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const selected = clubs.find(c => c.id === favorite);
  const close = () => dialog.current?.close();
  function open(showMenu: boolean) {
    setMenu(showMenu);
    dialog.current?.showModal();
  }
  useImperativeHandle(picker, () => () => open(false), []);
  const links = destinations.map(([path, label]) => (
    <Link key={path} to={path} onClick={close}
      aria-current={path === (pathname === "/pizarra" ? "/pizarra" : pathname.startsWith("/2027/radar") ? "/2027/radar" : "/") ? "page" : undefined}>
      {label}
    </Link>
  ));
  return <header className="market-header">
    <div className="market-wrap">
      <Link to="/" className="brand" aria-label="Liga1Calc, inicio">
        <svg width="30" height="32" viewBox="0 0 31 32" aria-hidden>
          <path d="M1 11 13 0H31L21 32H10L17 10 11 15Z" fill="#fa3359"/>
          <path d="M3 22H11L8 32H0Z" fill="currentColor"/>
        </svg>Liga1Calc
      </Link>
      <nav aria-label="Principal">{links}</nav>
      {selected ? <Link to={marketPath(selected)} className="my-club" aria-label={"Mi equipo, "+selected.name}>
        <img src={getTeamLogo(selected.id)} alt="" /><span>{selected.name}</span>
      </Link> : <button className="my-club" onClick={() => open(false)}>
        <Star size={18}/> Mi equipo
      </button>}
      <button className="mobile-menu" onClick={() => open(true)} aria-label="Abrir menú"><Menu /></button>
    </div>
    <dialog ref={dialog} aria-label={menu ? "Navegación" : "Mi equipo"} onClick={e => {
      if (e.target === dialog.current) close();
    }}>
      <div className="p-4">
        <div className="flex justify-between items-center">
          <strong>{menu ? "Navegación" : "Elige tu equipo"}</strong>
          <button aria-label="Cerrar" onClick={close} className="p-3"><X size={20}/></button>
        </div>
        {menu ? <nav>{links}<button onClick={() => setMenu(false)}>Elegir mi equipo</button></nav> :
          <div className="team-picker">
            {selected && <button onClick={() => {save(""); close();}} className="text-primary text-sm">Quitar de Mi equipo</button>}
            {clubs.map(c => <button key={c.id}
            aria-pressed={c.id === favorite} onClick={() => {if(c.id!==favorite)save(c.id); close();}}>
            <img src={getTeamLogo(c.id)} alt=""/>{c.name}
          </button>)}</div>}
      </div>
    </dialog>
  </header>;
}
