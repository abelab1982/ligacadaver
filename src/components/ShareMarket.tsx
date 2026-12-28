import { useState } from "react";
import { MessageCircle, Share2 } from "lucide-react";
import { shareUrl } from "@/lib/audience.mjs";
import { measure } from "@/lib/measurement";

type Props={ path:string; title:string; bucket:string; tab?:string; announced?:boolean };
export function ShareMarket({path,title,bucket,tab,announced}:Props) {
  const [copied,setCopied]=useState(false);
  const [fallback,setFallback]=useState("");
  const url=(method:string)=>shareUrl(path,tab,announced,method);
  const whatsapp="https://wa.me/?text="+encodeURIComponent(title+"\n"+url("whatsapp"));
  async function share(){
    setCopied(false);setFallback("");
    try {
      if(navigator.share){
        await navigator.share({title,text:title,url:url("native")});
        measure("share_native",bucket);
      }else{
        await navigator.clipboard.writeText(url("copy"));
        measure("share_copy",bucket);
        setCopied(true);
      }
    } catch(e) {
      if(e instanceof Error&&e.name==="AbortError")return;
      setFallback(url("copy"));
    }
  }
  return <>
    <a className="action" href={whatsapp} target="_blank" rel="noopener noreferrer"
      onClick={()=>measure("share_whatsapp",bucket)} aria-label="Compartir por WhatsApp">
      <MessageCircle size={16} className="text-emerald-400"/> WhatsApp
    </a>
    <button className="action" onClick={share}><Share2 size={16}/>{copied?"Enlace copiado":"Compartir"}</button>
    {fallback&&<input readOnly aria-label="Copia este enlace" className="w-full bg-muted p-3 rounded-xl"
      value={fallback} onFocus={e=>e.target.select()}/>}
  </>;
}
