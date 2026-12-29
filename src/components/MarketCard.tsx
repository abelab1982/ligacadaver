import { useState } from "react";
import { Download } from "lucide-react";
import { categories, clubs, cutoff, statusOf } from "@/data/market2027.mjs";
import { getTeamLogo } from "@/data/teamLogos";

type Props = {
  club: typeof clubs[number];
  category: keyof typeof categories;
  announced: boolean;
};

// All artwork stays on the device. Do not include embeds or third-party images.
export function MarketCard({ club, category, announced }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function download() {
    setError(false);
    setBusy(true);
    try {
      const rows = club[category].filter(m => !announced || m.announced);
      const color = {altas:"#47e3af", bajas:"#ff7385", voceados:"#ffc355"}[category];
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 430 + rows.length * 126;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error();
      const crest = new Image();
      crest.src = getTeamLogo(club.id);
      await Promise.all([crest.decode(), document.fonts.ready]);
      const scale = 160 / Math.max(crest.width, crest.height);
      const w = scale * crest.width, h = scale * crest.height;
      const text = (value: string,x: number,y: number,size: number,width: number,fill="#f6f8fd") => {
        ctx.font = "bold "+size+"px Inter, sans-serif";
        ctx.fillStyle = fill;
        ctx.fillText(value,x,y,width);
      };
      ctx.fillStyle = "#0b101a";
      ctx.fillRect(0,0,1080,canvas.height);
      ctx.fillStyle = "#1b2a44";
      ctx.fillRect(0,0,1080,230);
      ctx.fillStyle = "#fa3359";
      ctx.fillRect(0,0,18,230);
      ctx.drawImage(crest,138-w/2,115-h/2,w,h);
      text("MERCADO DE PASES    /    LIGA 1 PERÚ 2027",260,80,30,750,"#bfcbdb");
      text(club.name,260,161,65,765);
      text(categories[category]+" · "+rows.length+(announced?" · Solo anunciados":""),55,302,42,972,color);
      rows.forEach((m,i) => {
        const top = 335 + i * 126;
        ctx.fillStyle = "#151f30";
        ctx.fillRect(35,top,1010,116);
        text(m.player,59,top+49,39,565);
        text((category==="voceados" ? (m.outgoing ? "Posible salida" : "Posible llegada")+" · " : "")+
          (m.officialPost ? "X oficial · "+m.officialPost.label : "Fuente "+m.source.label),59,top+92,29,955,"#bfcbdb");
        ctx.textAlign = "right";
        text(statusOf(category,m),1015,top+49,32,366,category==="voceados" ? color : "#dde6f7");
        ctx.textAlign = "left";
      });
      text("LIGA1CALC.PE",54,canvas.height-34,33,450);
      text("Corte al "+cutoff,625,canvas.height-34,31,400,"#bfcbdb");
      const a = document.createElement("a");
      a.download = "Liga1Calc-"+club.slug+"-"+category+".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  return <div className="my-4">
    <button onClick={download} disabled={busy} className="action"><Download size={16}/>
      {busy ? "Preparando imagen…" : "Guardar tarjeta de "+categories[category].toLowerCase()}
    </button>
    {error && <p role="alert" className="text-sm mt-2">No se pudo guardar la imagen. Puedes compartir el enlace de la ficha.</p>}
  </div>;
}
