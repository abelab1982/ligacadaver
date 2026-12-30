import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Seo } from "@/components/Seo";
import { supabase } from "@/integrations/supabase/client";
import { MarketTrial, Assessment, type Analysis, type Trial } from "@/components/MarketTrial";
import { RadarTrail } from "@/components/RadarTrail";
import { sourceCount } from "@/data/xPosts2027.mjs";
import { clubs } from "@/data/market2027.mjs";

type Review = {analysis?:Analysis; id:string; posted_at:string; state:"pending" | "accepted"; club:string; player:string};
type Pilot = {
  automation?:Trial; pool?:Review[]; enabled:boolean; configured:boolean; spent:number; reserved:number; reads:number;
  last_ok:string | null; problem:string | null; pending:number; items:Review[];
};
const stamp = (value:string) => new Date(value).toLocaleString("es-PE", {timeZone:"America/Lima"});
const amount = (reads:number) => "US$ " + (reads * .005).toFixed(3);
const button = "rounded-lg border px-3 py-2 text-sm font-semibold hover:border-primary disabled:opacity-50";
const options = clubs;
const problems: Record<string,string> = {
  missing_token: "Falta configurar X_BEARER_TOKEN en los secretos de la función.",
  x_401: "X no aceptó la credencial. Comprueba la clave antes de reanudar.",
  x_402: "Revisa el saldo del proyecto en X.",
  x_403: "Revisa los permisos de lectura del proyecto de X.",
  x_429: "Se alcanzó un límite de X. Espera antes de reanudar.",
  expired_window: "Se venció el período de búsqueda. Reinicia la ventana para recuperar las últimas 12 horas.",
};

function priority(item:Review) {
  if(item.state!=="pending")return 0;
  if(item.analysis?.reason==="despedida_por_verificar" || item.analysis?.kind==="departure")return 2;
  return 1;
}

function ReviewRow({item, busy, save}: {item:Review; busy:boolean;
  save:(action:string,id:string,team?:string,label?:string)=>void}) {
  const [team,setTeam] = useState(item.analysis?.club || "");
  const [player,setPlayer] = useState(item.analysis?.player || "");
  return <li className="py-4 border-t">
    <div className="flex flex-wrap justify-between gap-2 items-center">
      <span className="text-sm text-muted-foreground">{stamp(item.posted_at)} · Lima</span>
      <a href={"https://x.com/i/status/" + item.id} className="text-primary text-sm underline py-2" target="_blank" rel="noopener noreferrer">Ver original en X ↗</a>
    </div>
    <Assessment item={item} />
    {item.state === "pending" ? <div className="flex gap-2 flex-wrap">
      <select aria-label="Equipo" value={team} onChange={e => setTeam(e.target.value)} className="bg-muted rounded-lg p-2 max-w-full">
        <option value="">Seleccionar equipo</option>
        {options.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input className="bg-muted rounded-lg p-2 flex-auto min-w-0" maxLength={80} placeholder="Jugador" aria-label="Jugador"
        value={player} onChange={e => setPlayer(e.target.value)} />
      <button className={button} disabled={busy || !team || player.trim().length < 2}
        onClick={() => save("accept",item.id,team,player.trim())}>Guardar para edición</button>
      <button className={button} disabled={busy} onClick={() => save("discard",item.id)}>Descartar</button>
    </div> : <div className="flex flex-wrap items-center gap-3">
      <span>{item.player} · {options.find(c => c.id === item.club)?.name}</span>
      <button className={button} disabled={busy} onClick={() => save("discard",item.id)}>Retirar</button>
    </div>}
  </li>;
}

export default function RadarAdmin() {
  const { user, isAdmin, loading } = useAuth();
  const [pilot,setPilot] = useState<Pilot>();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  const [confirm,setConfirm] = useState(false);
  const run = useCallback(async (action:string, post_id?:string, team?:string, label?:string) => {
    setBusy(true); setError(false); setConfirm(false);
    try {
      const result = await supabase.rpc("x_radar_admin" as never, {action,post_id,team,label} as never);
      if (result.error || !result.data) throw new Error("RPC");
      setPilot(result.data as Pilot);
    } catch { setError(true); }
    finally {setBusy(false);}
  }, []);
  useEffect(() => { if (isAdmin && user) void run("status"); },[isAdmin,user,run]);
  return <div className="h-full overflow-y-auto bg-background">
    <Seo title="Radar · Administración" description="Revisión del radar" path="/admin/radar" noindex />
    <main className="mx-auto max-w-3xl px-4 py-6 pb-16">
      <Link to="/admin" className="text-sm underline">← Administración</Link>
      <h1 className="text-3xl font-bold mt-5">Radar de X</h1>
      {loading ? <p>Cargando…</p> : !user ? <Link className="text-primary" to="/login">Iniciar sesión</Link> :
        !isAdmin ? <p>Se requiere el rol de administrador.</p> : <>
        <div className="flex items-center justify-between my-4">
          <p className="text-sm">{sourceCount + clubs.length} cuentas en seguimiento · Todos los días a las 8 a. m., 11 a. m., 2 p. m., 5 p. m. y 9 p. m. (Lima)</p>
          <button className={button} disabled={busy} onClick={() => run("status")}>Actualizar</button>
        </div>
        {error && <p role="alert">No se pudo completar la operación. Actualiza para verificar el estado.</p>}
        {pilot && <>
          <section className="bg-card rounded-xl border p-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <strong>{pilot.enabled ? "Captura activa" : "Captura pausada"}</strong>
              <span>{amount(pilot.spent)} de US$ 20</span>
            </div>
            <progress className="w-full my-3 accent-primary" max={4000} value={pilot.spent} />
            <p className="text-sm">{pilot.reads} lecturas de publicaciones · {pilot.automation?.user_reads ?? 0} consultas de autor · {amount(4000-pilot.spent)} disponibles</p>
            <p className="text-sm mt-2 text-muted-foreground">Estimación de US$ 0.005 por publicación y US$ 0.01 por autor. Incluye reservas sin confirmar. El piloto no se recarga. Revisa el gasto real en X.</p>
            <p className="text-sm my-3">Última captura correcta · {pilot.last_ok ? stamp(pilot.last_ok) : "Sin capturas"}</p>
            {pilot.problem && <p role="alert" className="my-2 text-primary">{problems[pilot.problem] || "Captura interrumpida. Revisa el saldo y el registro de la función."} ({pilot.problem})</p>}
            {pilot.enabled ? <button className={button} disabled={busy} onClick={()=>run("pause")}>Pausar captura</button> :
              pilot.spent > 3990 ? <p>Saldo inferior al lote mínimo de diez lecturas.</p> :
              pilot.problem === "expired_window" ?
              <button className={button} disabled={busy} onClick={()=>run("reset_window")}>Saltar el intervalo vencido</button> :
              confirm ? <div className="space-y-3">
                <p className="text-sm">Al iniciar se consumirán créditos reales. Verifica la clave, el límite de US$20 y la recarga automática desactivada en X.</p>
                <button className={button} disabled={busy} onClick={()=>run("start")}>Confirmar activación</button>
                <button className={button + " ml-2"} onClick={()=>setConfirm(false)}>Cancelar</button>
              </div> : <button className={button} disabled={busy || !pilot.configured || !!pilot.reserved} onClick={()=>setConfirm(true)}>Iniciar piloto</button>}
          </section>
          <RadarTrail signals={pilot.items}/>
          {pilot.automation && <MarketTrial trial={pilot.automation} pool={pilot.pool??[]} items={pilot.items} />}
          <h2 className="text-xl font-bold mt-6">Revisión editorial · {pilot.pending} pendientes</h2>
          <p className="text-sm my-3 text-muted-foreground">Se muestran hasta 100 mensajes recientes, con prioridad para las posibles despedidas pendientes. Guardar una referencia la deja en la lista privada para edición. Los anuncios oficiales inequívocos se incorporan automáticamente. Las demás propuestas requieren revisión.</p>
          {!pilot.items.length && <p>La bandeja está vacía.</p>}
          <ul>{[...pilot.items].sort((a,b)=>priority(b)-priority(a)).map(item => <ReviewRow key={item.id} item={item} busy={busy} save={run} />)}</ul>
        </>}
      </>}
    </main>
  </div>;
}
