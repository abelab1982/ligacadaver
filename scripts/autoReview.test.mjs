import {test} from "node:test";
import assert from "node:assert/strict";
import {inspect,advise,names,official} from "../supabase/functions/x-radar/review.mjs";
import {collect,accounts} from "../supabase/functions/x-radar/search.mjs";
import {clubs} from "../src/data/market2027.mjs";
const roster=["André Carrillo","Pedro Gallese"];
const reporters=["Gustavo_p4"];
const check=(text,handle="ClubALoficial")=>inspect({text},handle,roster,reporters);
test("club and reporter decisions are bound to different sources",()=>{
  assert.deepEqual(new Set(Object.keys(names)),new Set(clubs.map(c=>c.id)));
  assert.ok(Object.values(official).every(h=>accounts.includes(h)));
  assert.equal(check("¡Bienvenido, André Carrillo! 2027").kind,"arrival");
  assert.equal(check("André Carrillo no continuará en el club").kind,"departure");
  assert.equal(check("André Carrillo no será refuerzo de Alianza Lima").kind,"denial");
  assert.equal(check("Andre Carrillo jugará en Alianza Lima","Gustavo_p4").kind,"forecast");
  assert.equal(check("Alianza Lima negocia con André Carrillo","Gustavo_p4").kind,"negotiation");
  assert.equal(check("Andre Carrillo jugará en Alianza Lima","Ciencianista").kind,"hold");
  for(const txt of ["¿André Carrillo es nuevo jugador?", "Bienvenido, Pedro Gallese y André Carrillo 2027",
    "André Carrillo es nuevo jugador de Sport Boys", "André Carrillo renovó contrato", "Gracias, André Carrillo",
    "No es cierto que André Carrillo es nuevo refuerzo", "André Carrillo es nuevo entrenador",
    "André Carrillo es nuevo jugador de la reserva","André Carrillo es nuevo jugador para 2025",
    "André Carrillo es nuevo jugador de Boca Juniors",
    "Bienvenido, Juan Carlos 2027"])assert.equal(check(txt).kind,"hold",txt);
});
const lease={roster,reporters,authors:{},now:"2026-12-28T13:00:00Z",reserved:60,cursors:{},recheck:["123"],aiSlots:0};
test("backfill looks up an author once, never stores text, and never touches the search cursor",async()=>{
 const request=async url=>url.pathname==="/2/users"?Response.json({data:[{id:"24",username:"clubaloficial"}]}):
    Response.json({data:[{id:"123",author_id:"24",created_at:lease.now,text:"Bienvenido André Carrillo 2027"}]});
 const first=await collect(lease,"mock",request);
 assert.equal(first.userReads,1);assert.equal(first.reads,1);assert.deepEqual(first.cursors,{});
 assert.equal(first.candidates[0].analysis.kind,"arrival");
 assert.ok(!JSON.stringify(first).includes("Bienvenido"));
 const second=await collect({...lease,authors:first.authors},"mock",request);
 assert.equal(second.userReads,0);
});
test("external suggestions are private and must match the original text",async()=>{
 const output=player=>async()=>Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",
 text:JSON.stringify({club:"ali",player,action:"forecast"})}]}]});
 const raw="André Carrillo, a un paso de Alianza Lima";
 assert.equal((await advise(raw,"mock",output("André Carrillo"))).club,"ali");
 assert.equal(await advise(raw,"mock",output("Jugador Inventado")),null);
 assert.equal(await advise(raw,"mock",async()=>Response.json({status:"incomplete"})),null);
});

import {preview} from "../src/lib/marketPreview.mjs";
const event=(id,kind,handle="ClubALoficial",player="André Carrillo",club="ali")=>({
 id:String(id),posted_at:new Date(Date.UTC(2026,11,28,id)).toISOString(),state:"pending",analysis:{handle,club,player,kind}
});
test("a new name is only a private lead",()=>{
 const a=check("¡Bienvenido, Juan Salazar! 2027");
 assert.equal(a.kind,"hold");assert.equal(a.suggested,"Juan Salazar");
});
test("a forecast gets one hit only after a matching club announcement",()=>{
 const sample=[event(1,"forecast","Gustavo_p4"),event(2,"forecast","Gustavo_p4"),event(3,"arrival")];
 const r=preview(sample);
 assert.equal(r.cases.filter(i=>i.player==="André Carrillo"&&i.state==="hit").length,1);
 assert.ok(r.clubs[0].altas.find(m=>m.player==="André Carrillo").announced);
 assert.ok(!r.clubs[0].voceados.some(m=>m.player==="André Carrillo"&&!m.outgoing));
 assert.equal(r.changes.length,1);assert.equal(r.changes[0].signals,3);
 assert.equal(preview([event(3,"arrival","Gustavo_p4")]).changes.length,0);
 assert.equal(preview([event(3,"arrival","Universitario")]).changes.length,0);
 assert.equal(preview([event(3,"arrival"),event(4,"denial")]).conflicts.length,1);
 assert.equal(preview([event(3,"arrival"),event(4,"denial")]).changes.length,0);
  const incompatible=preview([event(3,"arrival"),event(4,"arrival","Universitario","André Carrillo","uni")]);
  assert.equal(incompatible.changes.length,0);
  assert.equal(incompatible.conflicts.length,2);
});
test("negotiations, old links and withdrawn items never get scored",()=>{
 const r=preview([event(1,"negotiation","Gustavo_p4"),event(2,"arrival"),{...event(4,"denial"),state:"discarded"}]);
 assert.ok(!r.cases.some(i=>i.player==="André Carrillo"));
 assert.equal(preview([{id:"2137349080842211502"}]).repeated.length,1);
 assert.equal(preview([event(1,"forecast","Gustavo_p4"),event(2,"denial")]).cases.filter(i=>i.state==="miss").length,1);
 assert.equal(preview([event(1,"forecast","Gustavo_p4"),event(2,"departure")]).cases.find(i=>i.player==="André Carrillo").state,"open");
});
test("full reservation never charges for profiles or sends unidentified posts to AI",async()=>{
  const ids=Array.from({length:10},(_,i)=>String(i+10));
  let requests=0;
  const result=await collect({...lease,reserved:10,recheck:ids,aiSlots:6},"mock",async()=>{
    requests++;
    return Response.json({data:ids.map(id=>({id,author_id:id,text:"Nuevo jugador",created_at:lease.now}))});
  },"mock");
  assert.equal(requests,1);
  assert.equal(result.userReads,0);
  assert.equal(result.calls,0);
  assert.ok(result.warn.includes("autor_sin_verificar"));
  assert.ok(result.candidates.every(c=>c.analysis.kind==="hold"));
});
test("a missing AI key or an empty monthly allowance disables external requests",async()=>{
  for(const [aiKey,aiSlots] of [["",6],["mock",0]]){
    let calls=0;
    const result=await collect({...lease,aiSlots,authors:{"24":"ClubALoficial"}},"mock",async()=>{
      calls++;
      return Response.json({data:[{id:"123",author_id:"24",created_at:lease.now,text:"Bienvenido, Juan Salazar 2027"}]});
    },aiKey);
    assert.equal(calls,1);
    assert.equal(result.calls,0);
    assert.equal(result.candidates[0].analysis.reason,"sin_identidad");
  }
});

test("OpenRouter uses the dedicated credential, structured output and a private, price-limited route",async()=>{
  let sent;
  const raw="Juan Salazar negocia con Alianza Lima";
  const hint={player:"Juan Salazar",club:"ali",action:"negotiation"};
  const run=async status=>collect({...lease,authors:{"24":"ClubALoficial"},aiSlots:1},"x-mock",async(url,options)=>{
    if(url instanceof URL && url.hostname==="api.x.com"){
      return Response.json({data:[{id:"123",author_id:"24",created_at:lease.now,text:raw}]});
    }
    sent={url,options,body:JSON.parse(options.body)};
    if(status!==200)return new Response("private response",{status});
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:JSON.stringify(hint)}]}]});
  },"router-mock");
  const result=await run(200);
  assert.equal(sent.url,"https://openrouter.ai/api/v1/responses");
  assert.equal(sent.options.headers.Authorization,"Bearer router-mock");
  assert.equal(sent.options.redirect,"error");
  assert.equal(sent.body.model,"openai/gpt-5.4-nano");
  assert.equal(sent.body.provider.zdr,true);
  assert.equal(sent.body.provider.max_price.completion,1.25);
  assert.equal(sent.body.store,false);
  assert.equal(sent.body.text.format.strict,true);
  assert.equal(result.calls,1);
  assert.equal(result.candidates[0].analysis.kind,"hold");
  assert.deepEqual(result.candidates[0].analysis.hint,hint);
  assert.ok(!JSON.stringify(result).includes(raw));
  for(const [status,code] of [[401,"or_auth"],[402,"or_balance"],[503,"or_unavailable"]]){
    const failure=await run(status);
    assert.deepEqual(failure.warn,[code]);
    assert.equal(failure.candidates[0].analysis.kind,"hold");
    assert.ok(!failure.candidates[0].analysis.hint);
    assert.doesNotMatch(JSON.stringify(failure),/mock|private response/);
  }
});

test("club announcements cannot be made by fan accounts, unverified channels or quoted posts",()=>{
  for(const [id,handle] of Object.entries(official)){
    const result=check("Bienvenido, Pedro Gallese 2027",handle);
    assert.equal(result.kind,"arrival",handle);
    assert.equal(result.club,id);
    assert.equal(check("Pedro Gallese no continuará en el club",handle).kind,"departure");
    assert.equal(check("Gracias, Pedro Gallese",handle).kind,"hold");
    assert.equal(check("Bienvenido Pedro Gallese 2027 https://x.com/test/status/123",handle).kind,"hold");
  }
  for(const h of ["ClubCUoficial","clubchankascyc","cdmoquegua","clubjuanpablo2","clubshuancayo_","PortalRosado"]){
    assert.equal(check("Bienvenido, Pedro Gallese 2027",h).kind,"hold");
  }
});

test("a first-name farewell is flagged for review without guessing the transfer",async()=>{
 const player="Jean Pierre Archimbaud";
 const short="¡Gracias por todo, Jean Pierre! 💙 Gracias por tu entrega. Éxitos en tus próximos proyectos.";
 const full=short.replace("Jean Pierre",player);
 const check=(text,players=[player])=>inspect({text},"ClubALoficial",players,reporters);
 assert.deepEqual(check(short),{handle:"ClubALoficial",club:"ali",kind:"hold",
    reason:"despedida_por_verificar",suggested:player});
 assert.equal(check(short,[player,"Jean Pierre Pérez"]).suggested,undefined);
 assert.equal(check(full).kind,"departure");
 assert.equal(check(player+" no seguirá en el club.").kind,"departure");
 for (const msg of ["Gracias, "+player,"Gracias por todo, "+player+"!","Gracias por todo, "+player+"! Exitos en el partido.",
    full+" Renovamos contigo.",full+" Y Pedro Gallese",full+" ¿Lo recuerdas?",full+" https://x.com/prensa/status/11",
    full+" Entrenador del primer equipo",full+" Selección nacional",full+" Sigue con nosotros"]) {
   assert.equal(check(msg,[player,"Pedro Gallese"]).kind,"hold",msg);
 }
 assert.equal(inspect({text:full},"Gustavo_p4",[player],reporters).kind,"hold");
 const r=await collect({...lease,recheck:[],authors:{24:"ClubALoficial"},roster:[player]},"mock",async u=>{
   const q=u.searchParams.get("query");
   const data=q.includes("from:ClubALoficial")&&q.includes("gracias") ?
     [{id:"2137713451585638404",created_at:lease.now,author_id:"24",text:short}] : [];
   return Response.json({data,meta:{result_count:data.length}});
 });
 assert.equal(r.reads,1);
 assert.equal(r.candidates[0].analysis.reason,"despedida_por_verificar");
 assert.equal(r.calls,0);
 assert.ok(!JSON.stringify(r).includes("Gracias"));
});
