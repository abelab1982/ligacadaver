import { activity, createMeter } from "./audience.mjs";
import { trackPageView } from "./gtm";

const enabled = location.origin === "https://www.liga1calc.pe" &&
  !navigator.webdriver && navigator.doNotTrack!=="1" &&
  !(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl &&
  !/bot|spider|crawler|preview|headless|lighthouse/i.test(navigator.userAgent);

function send(metric:string,segment:string){
  const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const url=import.meta.env.VITE_SUPABASE_URL;
  if(!url||!key)return;
  // Always use the public client key, even in a signed-in admin's browser.
  void fetch(url+"/rest/v1/rpc/liga_count_event",{
    method:"POST",headers:{"Content-Type":"application/json",apikey:key,
      ...(key.startsWith("eyJ")?{Authorization:"Bearer "+key}:{})},
    referrerPolicy:"no-referrer",credentials:"omit",keepalive:true,
    body:JSON.stringify({metric_name:metric,bucket:segment})
  }).catch(()=>{});
}
const meter = createMeter(send);
let entered = false;
function recordActivity(entry: boolean) {
  try {
    const favorite=localStorage.getItem("liga1calc:favorite");
    for(const event of activity(localStorage,Date.now(),!!favorite,entry))send(event,"all");
  } catch { /* Blocked storage disables only the browser counters. */ }
}

type Hit={url:string};
type AnalyticsWindow=Window & {va?:(method:string,data:unknown)=>void;vaq?:unknown[][]};
function vercelView(path:string){
  const host=window as AnalyticsWindow;
  if(!host.va){
    host.vaq=host.vaq||[];
    host.va=(...args)=>host.vaq!.push(args);
    const script=document.createElement("script");
    script.dataset.disableAutoTrack="1";
    script.src="/_vercel/insights/script.js";
    script.defer=true;
    document.head.appendChild(script);
  }
  // Each queued view captures its own path even when the script loads late.
  host.va("beforeSend",(event:Hit)=>({...event,url:location.origin+path}));
  host.va("pageview",{path});
}

export function visit(path:string,search:string){
  if(!enabled)return;
  const page=meter.visit(path,search,document.referrer);
  if(!page)return;
  recordActivity(!entered);
  entered = true;
  vercelView(page.path);
  trackPageView(page.path);
}

type Action="tab"|"save_club"|"search_empty"|"search_match"|"source_open"|"post_open"|"announced"|
  "news_open"|"squad_open"|"board_share"|"board_download"|"share_native"|"share_copy"|"share_whatsapp";
export function measure(metric:Action,bucket="all"){
  if(!enabled)return;
  meter.action(metric,bucket);
  if(metric==="save_club")recordActivity(false);
  (window.dataLayer ||= []).push({event:"liga_"+metric,segment:bucket});
}
