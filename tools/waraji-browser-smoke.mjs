import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {FOREST_WARAJI} from '../game/forest-region.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
import {roadsideInputYaw} from '../game/walking-camera.mjs';
const name=process.env.DROP_ENGINE||'chromium',engine=name==='webkit'?webkit:chromium;
const browser=await engine.launch(name==='chromium'&&process.env.HUMAN_CHROMIUM?{executablePath:process.env.HUMAN_CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {});
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:8770/';
await fs.mkdir('test-results',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message);});
 page.on('console',m=>{if(m.type()==='error'&&/shader error|shader compilation/i.test(m.text()))errors.push(m.text());});
 await page.goto(base+'game/qa.html?qa=1&exploreDebug=1&exploreStart=bridgevillage&npc=traveler&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
 await page.locator('#game[data-at=wind-traveler]').waitFor({timeout:180000});
 assert.equal(await page.locator('#game').getAttribute('data-waraji-rumor'),'false');
 await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor({timeout:30000});
 let lines=[];
 for(let i=0;i<3;i++){
  lines.push(await page.locator('#line').evaluate(n=>{const c=n.cloneNode(true);c.querySelectorAll('rt,rp').forEach(e=>e.remove());return c.textContent;}));
  if(i<2)assert.equal(await page.locator('#game').getAttribute('data-waraji-rumor'),'false');
  await page.locator('#line').tap();
 }
 assert.match(lines.join(''),/草鞋.*駆け出/);assert.doesNotMatch(lines.join(''),/雫森|足洗い|祠|神社/);
 await page.locator('#game[data-waraji-rumor=true]').waitFor({timeout:30000});
 console.log(name,'traveller dialogue alone sets the rumor');
 await page.goto(base+'game/qa.html?qa=1&exploreDebug=1&exploreStart=forest-waraji&heard=1&rank=50&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
 const g=page.locator('#game');
 try{await page.locator('#game[data-ready=true][data-zone=world][data-x]').waitFor({timeout:180000});}
 catch(e){console.log('state',await g.evaluate(x=>({...x.dataset})),errors);await page.screenshot({path:'test-results/waraji-load-failure-'+name+'.png'});throw e;}
 await page.screenshot({path:'test-results/waraji-shrine-'+name+'.png'});
 const target=toContinuousWorld(FOREST_WARAJI.trigger);
 const next=async()=>JSON.parse(await g.evaluate(e=>JSON.stringify({x:+e.dataset.x,z:+e.dataset.z,mode:e.dataset.encounterState,loading:e.dataset.encounterLoading})));
 let keys=new Set();
 for(let i=0;i<20;i++){
   const p=await next();if(p.mode||p.loading)break;
   const yaw=roadsideInputYaw(p,'world'),dx=target.x-p.x,dz=target.z-p.z;
   const side=dx*Math.cos(yaw)+dz*Math.sin(yaw),down=-dx*Math.sin(yaw)+dz*Math.cos(yaw);
   const desired=new Set();if(Math.abs(side)>.07)desired.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.07)desired.add(down>0?'ArrowDown':'ArrowUp');
   for(const k of keys)if(!desired.has(k))await page.keyboard.up(k);
   for(const k of desired)if(!keys.has(k))await page.keyboard.down(k);
   keys=desired;await page.waitForTimeout(250);
 }
 for(const k of keys)await page.keyboard.up(k);
 await page.locator('#game[data-encounter=rare-waraji-spirit][data-encounter-state=ready]').waitFor({timeout:120000});
 await page.screenshot({path:'test-results/waraji-enemy-'+name+'.png'});
 for(let i=0;i<10;i++){
  console.log(name,'round',i+1,await g.getAttribute('data-party-battle'));
  await page.locator('[data-move=attack]:not([hidden])').tap({timeout:30000});
  if(await page.locator('[data-move=paper]:not([hidden])').isVisible())await page.locator('[data-move=paper]:not([hidden])').tap({timeout:30000});
  else {const a=page.locator('[data-move=attack]:not([hidden])');if(await a.isVisible())await a.tap({timeout:30000});}
  if(i===0){
   try{await page.locator('#game[data-encounter-state=attack]').waitFor({timeout:30000});await page.screenshot({path:'test-results/waraji-wide-'+name+'.png'});}catch(e){console.log('attack screenshot',e.message);}
  }
  try{await page.waitForFunction(()=>['ready','win','lose'].includes(document.querySelector('#game').dataset.encounterState)&&document.querySelector('#game').dataset.partyBattle&&JSON.parse(document.querySelector('#game').dataset.partyBattle).picker!=='white',null,{timeout:180000});}catch(e){console.log('battle state',await g.evaluate(x=>({...x.dataset})),errors);await page.screenshot({path:'test-results/waraji-battle-failure-'+name+'.png'});throw e;}
  const mode=await g.getAttribute('data-encounter-state');
  if(mode==='win')break;assert.notEqual(mode,'lose');
 }
 await page.locator('#game[data-encounter-state=win]').waitFor({timeout:90000});
 assert.deepEqual(JSON.parse(await g.getAttribute('data-rare-gear')),['tsukumoWaraji']);
 await page.screenshot({path:'test-results/waraji-victory-'+name+'.png'});
 await page.locator('[data-move=close]:not([hidden])').tap({timeout:30000});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.rareGearSettled||'{}').tsukumoWaraji===1,null,{timeout:90000});
 assert.deepEqual(errors,[]);console.log(name,'actual shrine approach, victory and unique gear settlement confirmed');
 await ctx.close();
} finally {await browser.close();}
