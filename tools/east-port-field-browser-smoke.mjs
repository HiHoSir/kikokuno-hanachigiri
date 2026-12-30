import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import binary from '@sparticuz/chromium';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
import {INNER_PORTS} from '../game/inner-sea-route.mjs';
const bases=[['west-bridge','world',toContinuousWorld({x:195,z:97})],['east-bridge','world',toContinuousWorld({x:208.8,z:59.9})],['east-overview','world',toContinuousWorld({x:220,z:61.7})],['local-exit','east-port',{x:227.8,z:53.43922651933702}],['harbor','world',toContinuousWorld({x:230.5,z:53.43922651933702})]];
const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args}),url='http://127.0.0.1:8885/game/?graphics=balanced&qa=1';
async function start(name,zone,p,flags=31){
 let saved;const initial={...checkpoint(zone,p,2),windFlags:flags,handled:['mizuchi-boss','earth-guardian',...(flags&8?['wind-tengu']:[])],face:[1,0]};
 assert(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},initial),name+' invalid save');
 const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap({timeout:40000});await page.locator('#game[data-zone='+zone+'][data-cinema=done]').waitFor({timeout:120000});await page.waitForTimeout(1000);
 return {page,ctx,errors};
}
try{
 for(const [name,zone,p] of bases.filter(row=>!process.env.SCREEN_ONLY||process.env.SCREEN_ONLY.split(',').includes(row[0]))){const {page,ctx,errors}=await start(name,zone,p);try{await page.screenshot({path:'screens/'+name+'.png',timeout:120000});console.log(name,await page.locator('#game').evaluate(e=>({x:e.dataset.x,z:e.dataset.z,zone:e.dataset.zone})),errors);assert.deepEqual(errors,[]);}finally{await ctx.close();}}
 for(const flags of process.env.SCREEN_ONLY?[]:[7,31]){
  const p=toContinuousWorld(INNER_PORTS.wind.board),{page,ctx,errors}=await start('boat flags '+flags,'world',p,flags);
  try{
   const g=page.locator('#game');
   await g.and(page.locator('[data-at="wind-dock"]')).waitFor({timeout:90000});
   // Tap the center of the exploration screen: the ordinary shared action.
   await page.touchscreen.tap(426,190);
   if(flags===7){
    await page.waitForTimeout(700);assert.equal(await g.getAttribute('data-inner-sail'),'ashore');console.log('boat before reconciliation: denied');
   }else{
    await page.waitForFunction(()=>document.querySelector('#game').dataset.innerSail!=='ashore',{},{timeout:60000});
    console.log('boat board',await g.getAttribute('data-inner-sail'));
    await page.waitForTimeout(800);await page.touchscreen.tap(426,190);
    await page.waitForFunction(()=>document.querySelector('#game').dataset.innerSail==='ashore',{},{timeout:60000});
    assert.equal(await g.getAttribute('data-zone'),'world');assert.equal(+await g.getAttribute('data-x'),p.x);assert.equal(+await g.getAttribute('data-z'),+p.z.toFixed(2));console.log('boat land: identical field deck');
   }assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
