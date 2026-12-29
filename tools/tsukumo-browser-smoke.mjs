import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const name=process.env.DROP_ENGINE||'chromium',engine=name==='webkit'?webkit:chromium;
const browser=await engine.launch(name==='chromium'&&process.env.HUMAN_CHROMIUM?{executablePath:process.env.HUMAN_CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {});
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:8770/';
await fs.mkdir('test-results',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.__tsukumoHistory=[];
  new MutationObserver(records=>{
   for(const r of records)if(r.target.id==='game'&&r.attributeName==='data-tsukumo-strike'){
    const d=JSON.parse(r.target.dataset.tsukumoStrike),line=document.querySelector('#skirmish-line')?.cloneNode(true);
    line?.querySelectorAll('rt').forEach(n=>n.remove());window.__tsukumoHistory.push({...d,text:line?.textContent});
   }
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-tsukumo-strike']});
 });
 await page.goto(base+'game/qa.html?debug=1&qa=1&enemy=mouse&second=crab&rank=5&roll=hit&graphics=balanced&tsukumo=1',{waitUntil:'domcontentloaded',timeout:120000});
 await page.locator('#debug-launch-button').tap({timeout:90000});
 await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:90000});
 await page.locator('[data-move=attack]:not([hidden])').tap({timeout:90000});
 await page.locator('[data-move=targetEnemy0]:not([hidden])').tap({timeout:90000});
 const g=page.locator('#game');
 try{await page.waitForFunction(()=>window.__tsukumoHistory.some(d=>d.extra&&d.enemy===1&&!d.acted),null,{timeout:120000});}
 catch(e){console.log('history',await page.evaluate(()=>window.__tsukumoHistory));await page.screenshot({path:'test-results/tsukumo-failure-'+name+'.png'});throw e;}
 const extra=await page.evaluate(()=>window.__tsukumoHistory.find(d=>d.extra&&d.enemy===1&&!d.acted));assert.equal(extra.hp[0],0);
 assert.match(extra.text,/九十九神/);
 await page.screenshot({path:'test-results/tsukumo-extra-'+name+'.png'});
 await page.locator('#game[data-encounter-state=win]').waitFor({timeout:90000});
 const victory=JSON.parse(await g.getAttribute('data-tsukumo-strike'));assert.deepEqual(victory.hp,[0,0]);assert.ok(victory.phaseAt>extra.phaseAt);
 assert.deepEqual(errors,[]);console.log(name,'two timed strikes, retarget and victory confirmed');
 await ctx.close();
} finally {await browser.close();}
