import { preview } from 'vite';
import { chromium } from 'playwright-core';
import bin from '@sparticuz/chromium';
import assert from 'node:assert/strict';
const server = await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}});
const site = 'http://127.0.0.1:4173';
const browser = await chromium.launch({executablePath:await bin.executablePath(),args:bin.args,headless:true});
try {
 const page=await browser.newPage();
 page.setDefaultTimeout(4500);
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message.slice(0,100)));
 await page.route("**/*",route=>route.request().url().startsWith(site+'/')?route.continue():route.abort());
 const go=async path=>{await page.goto(site+path);await page.locator(".season-shell h1").waitFor();await page.evaluate(()=>document.fonts.ready)};
 const sizes=[320,360,390,402,720,1024,1040,1240,1440];
 async function inspect(label) {
  for (const width of sizes) {
   await page.setViewportSize({width,height:860});
   await page.waitForTimeout(75);
   let d=await page.evaluate(()=>{
    const shell=document.querySelector('.season-shell');
    const over=[...document.querySelectorAll('.market-tabs button,.market-club,.profile-tools,.market-header .market-wrap,.market-rail,.move-detail,.market-filters,.market-wrap,.season-shell')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className);
    const box=document.querySelector('.market-club, .move-detail, .radar-view nav')?.getBoundingClientRect();
    return [shell.scrollWidth-shell.clientWidth,Math.round(box?.top),over.slice(0,3)]
   });
   console.log("LAYOUT",label,width,JSON.stringify(d));
   assert.equal(d[0],0)
  }
 }
 await go('/');
 const cards=page.locator('.market-club');
 assert.equal(await cards.count(),18);
 assert.equal(await page.locator('.market-club img').evaluateAll(imgs=>imgs.filter(i=>!i.naturalWidth).length),0);
 await inspect('home');
 assert.equal(await page.evaluate(()=>document.fonts.check('italic bold 46px "Barlow Condensed"')&&document.fonts.check('bold 14px Inter')),true);
 await page.setViewportSize({width:390,height:844});
 await page.locator('.my-club').click();
 await page.locator('.team-picker button').first().click();
 await page.reload();
 await page.locator('a.my-club').waitFor();
 await page.locator('.announced-toggle').click();
 await page.waitForFunction(()=>document.querySelector('.market-tabs b').innerText==='42');
 await page.locator('.announced-toggle').click();
 await page.locator('[type=search]').fill('vidales');
 await page.waitForFunction(()=>document.querySelectorAll('.market-club').length===1);
 await page.locator('[type=search]').fill('');
 await page.locator('.market-tabs [data-move=bajas]').click();
 await page.waitForFunction(()=>location.search.includes('bajas'));
 await page.locator('.market-tabs [data-move=voceados]').click();
 await page.waitForFunction(()=>location.search.includes('voceados'));
 await cards.first().click();
 await page.locator('.group-heading').first().waitFor();
 assert.equal(await page.locator('.group-heading').count(),2);
 assert.equal(await page.locator('.move-detail').count(),5);
 await inspect('club');
 const dl=page.waitForEvent('download');
 await page.getByText('Guardar tarjeta de voceados').click();
 assert.match((await dl).suggestedFilename(),/voceados.png$/);
 await page.locator('.profile-tools a').first().click();
 await page.locator('.directory').waitFor();
 assert.ok(page.url().includes('voceados'));
 await page.locator('.market-rail a').first().click();
 await page.locator('.radar-view nav').waitFor();
 await inspect('radar');
 await go('/2027/radar/ranking');
 await page.getByRole('heading',{level:1,name:'Aciertos del mercado'}).waitFor();
 await page.setViewportSize({width:360,height:800});
 await go('/2027/radar/fuentes');
 assert.equal(await page.getByText('Cuenta oficial',{exact:true}).count(),15);
 await inspect('sources');
 await go('/2027/radar/fuentes?club=com');
 assert.equal(await page.getByText('Cuenta oficial',{exact:true}).count(),1);
 assert.equal(await page.locator('a[href="https://x.com/cu_cutervo"]').count(),1);
 await go('/2027/equipos/melgar');
 assert.equal(await page.locator('a[href="https://x.com/MelgarOficial/status/2129253270954623015"]').first().isVisible(),true);
 await inspect('melgar');
 await go('/2027/equipos/alianza-lima?ver=voceados');
 assert.equal(await page.locator('.move-detail > a[aria-label^="Anuncio oficial"]').count(),0);
 assert.equal(await page.locator('.move-detail').filter({hasText:'Archimbaud'}).count(),0);
 await page.locator('.market-tabs [data-move=bajas]').click();
 await page.waitForFunction(()=>location.search.includes('bajas'));
 const arch=page.locator('.move-detail').filter({hasText:'Jean Pierre Archimbaud'});
 assert.equal(await arch.count(),1);
 assert.match(await arch.innerText(),/Anunciado/);
 assert.match(await arch.innerText(),/Destino por confirmar/);
 assert.equal(await arch.locator('a[href="https://x.com/ClubALoficial/status/2137713451585638404"]').first().isVisible(),true);
 await page.locator('.announced-toggle').click();
 await page.waitForFunction(()=>location.search.includes('anuncios=1'));
 assert.equal(await arch.count(),1);
 for (const slug of ['san-martin','melgar']){
   await go('/2027/equipos/'+slug+'?ver=voceados');
   assert.equal(await page.locator('.move-detail').filter({hasText:'Archimbaud'}).count(),1);
 }
 assert.deepEqual(errors,[]);
 console.log("UI VERIFIED");
} finally {
 await browser.close();
 server.httpServer.close();
}
