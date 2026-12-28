// Actual two-monster field combat, both orientations through debug entry. 
import assert from 'node:assert/strict';
import {webkit,chromium} from 'playwright';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
const engine=process.env.STORM_ENGINE||'webkit',browser=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{});
fs.mkdirSync('test-results',{recursive:true});
const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference'});
const page=await context.newPage(),errors=[],assetResponses=[];
const mainSave='hanachigiri:story:suspend',sentinel='storm-qa-preserve-main-save';
await context.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:mainSave,value:sentinel});
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.url().includes('flower-storm-')&&r.url().endsWith('.webp'))assetResponses.push(r.status());});
try{
 await page.goto(base+(process.env.STORM_RELEASE==='1'?'game/qa.html':'game/index.html')+'?debug=1&enemy=tanuki&second=kodama&party=1&rank=5&roll=hit&qa=1&graphics=balanced');
 await page.locator('#debug-launch-button').tap({timeout:120000});
 await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:120000});
 const battle=async()=>JSON.parse(await page.locator('#game').getAttribute('data-party-battle'));
 const move=id=>page.locator('[data-move='+id+']:not([hidden])').tap({timeout:90000});
 const waitReady=()=>page.waitForFunction(()=>document.querySelector('#game').dataset.encounterState==='ready'&&JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='hizuki',{},{timeout:120000});
 // Record each actual rendered line and its matching party state in the
 // page, not in a later automation command. On slow software Chromium the
 // next frame/actor may already have replaced the combat notification.
 await page.evaluate(()=>{
  const line=document.querySelector('#skirmish-line'),game=document.querySelector('#game');
  window.__stormTrace=[];
  new MutationObserver(()=>{
   const c=line.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());
   window.__stormTrace.push({log:c.textContent,mode:game.dataset.encounterState,party:JSON.parse(game.dataset.partyBattle)});
  }).observe(line,{childList:true,subtree:true,characterData:true});
 });
 for(const orientation of ['portrait','landscape']){
  if(orientation==='landscape')await page.setViewportSize({width:852,height:393});
  const initial=await battle();
  await move('spells');assert.match(await page.locator('[data-move=flowerStorm]').evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent;}),/全体/);
  await move('flowerStorm');assert.equal((await battle()).picker,'white');
  assert.equal(await page.locator('[data-move=targetEnemy0]').isVisible(),false);
  await page.evaluate(()=>{window.__stormTrace=[];});
  await move('guard');
  await page.waitForFunction(()=>document.querySelector('#game').dataset.flowerStorm==='2'&&document.querySelector('#game').dataset.encounterState==='heroCast',{},{timeout:120000});
  // Wait for actual painted alpha and the hit frame; use a short screenshot
  // capture while the existing canvas still contains the storm effect.
  const painted=await (await page.waitForFunction(()=>{
   const g=document.querySelector('#game'),c=document.querySelector('#leap-brush');
   if(g.dataset.flowerStorm!=='2'||c.hidden||!c.dataset.stormGuards)return false;
   const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let n=0;for(let i=3;i<a.length;i+=64)if(a[i]>36)n++;
   if(n<=25)return false;
   const guards=JSON.parse(c.dataset.stormGuards),sx=c.width/c.clientWidth,sy=c.height/c.clientHeight;
   let overlap=0;
   for(const r of guards){
    const x0=Math.max(0,Math.ceil(r.left*sx)),x1=Math.min(c.width,Math.floor(r.right*sx));
    const y0=Math.max(0,Math.ceil(r.top*sy)),y1=Math.min(c.height,Math.floor(r.bottom*sy));
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(a[(y*c.width+x)*4+3]>0)overlap++;
   }
   return {guards:guards.length,overlap,visiblePixels:n,bounds:guards};
  },{},{timeout:120000})).jsonValue();
  assert.equal(painted.guards,2);assert.equal(painted.overlap,0);
  console.log(orientation,'protected sprite pixels',painted);
  await page.screenshot({path:'test-results/'+engine+'-flower-storm-'+orientation+'.png'});
  await page.waitForFunction(()=>document.querySelector('#game').dataset.flowerStorm==='0'&&document.querySelector('#leap-brush').hidden,{},{timeout:120000});
  await waitReady();
  // Deliberately inspect after the whole turn: the notification is no longer
  // live, so the captured rendered event must prove both damage and MP.
  const trace=await page.evaluate(()=>window.__stormTrace);
  const hit=trace.find(x=>x.mode==='heroCast'&&/化け狸.*11.*木霊.*11/.test(x.log));
  assert.ok(hit,'missing simultaneous hit notification: '+JSON.stringify(trace));
  assert.match(hit.log,/花嵐！ 化け狸に 11 のダメージ。 木霊に 11 のダメージ。/);
  assert.equal(hit.party.mp,initial.mp-8);assert.equal(hit.party.whiteMP,initial.whiteMP);
  assert.equal((await battle()).mp,initial.mp-8);
  console.log(orientation,hit.log+' / 技 '+initial.mp+'→'+hit.party.mp);
 }
 assert.equal(assetResponses.filter(x=>x===200).length,2);assert.deepEqual(errors,[]);
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),mainSave),sentinel);
 console.log(engine+' flower storm two slots, portrait/landscape, no target picker, MP once, alpha rendered, overlay cleared');
}finally{await context.close();await browser.close();}
