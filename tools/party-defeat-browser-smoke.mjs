import {trackBattleReturn,assertBattleReturnHidden} from './battle-hud-return-qa.mjs';
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {LAKE_INN,innCheckpoint} from '../game/inn-checkpoint.mjs';
import {roomExteriorPoint} from '../game/room-entrances.mjs';
import {makePlans} from '../game/runtime/lake-interior-3d/plans.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
const base=process.env.DEFEAT_TEST_URL||'http://127.0.0.1:8766/game/';
const engine=process.env.DEFEAT_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:undefined);
const seed=state=>{const bytes={};const storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};assert.ok(writeSuspend(storage,state));return bytes;};
const plain=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent;});
const key=saveKey('suspend',1),saved=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const run=async(state,task)=>{
 const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await context.addInitScript(data=>{if(!localStorage.getItem('defeat-test-seeded')){for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);localStorage.setItem('defeat-test-seeded','1');}Math.random=()=>.5;},seed(state));
  await page.goto(base+'?graphics=balanced&v=defeatRules1');await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-cinema=done]').waitFor({timeout:120000});
  await task(page);assert.deepEqual(errors,[]);
 }catch(e){await page.screenshot({path:'test-results/'+engine+'-defeat-failure.png'}).catch(()=>{});console.error(e,errors,await page.locator('#game').getAttribute('data-encounter-state'));throw e;}
 finally{await context.close();}
};
const partial={...checkpoint('valley',{x:-4.08,z:15.4},2),combatVitals:{hp:1,mp:7,items:0},money:11,lastInn:LAKE_INN};
fs.mkdirSync('test-results',{recursive:true});
try{
 if(!process.env.DEFEAT_ONLY_MEAL)await run(partial,async page=>{
  for(const k of ['ArrowDown','ArrowRight','ArrowUp','ArrowLeft']){
   if(await page.locator('#game[data-encounter]').count())break;
   await page.keyboard.down(k);await page.waitForTimeout(450);await page.keyboard.up(k);await page.waitForTimeout(200);
  }
  await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:60000});
  await page.locator('[data-move=guard]').tap();
  await page.locator('[data-move=guard]').tap();
  await page.locator('#game[data-encounter-state=lose]').waitFor({timeout:60000});
  assert.match(await plain(page.locator('#skirmish-line')),/緋月は戦闘不能/);
  await trackBattleReturn(page);
  await page.waitForTimeout(2000);await page.locator('[data-move=close]').tap();
  await page.locator('.lake-room[data-transition=ready]').waitFor({timeout:120000});
  await assertBattleReturnHidden(page);
  const r=await saved(page);assert.equal(r.zone,'lake');assert.equal(r.lastInn,LAKE_INN);assert.equal(r.rescueBy,'companion');assert.equal(r.money,9);
  assert.equal(r.combatVitals.hp,1);assert.equal(r.combatVitals.mp,7);assert.equal(r.shirotaeProgress.hp,12);assert.equal(r.shirotaeProgress.mp,7);
  const frame=page.frameLocator('.lake-room__frame');await frame.locator('#view[data-ready=true]').waitFor({timeout:120000});
  assert.match(await plain(frame.locator('#speech-line')),/仲間が担いで/);
  await page.screenshot({path:'test-results/'+engine+'-defeat-rescue.png'});
  console.log(engine,'leader defeat, living ally unchanged, correct inn and one penalty',JSON.stringify({money:r.money,hp:r.combatVitals.hp,mp:r.combatVitals.mp,white:r.shirotaeProgress.hp,whiteMP:r.shirotaeProgress.mp,rescueBy:r.rescueBy}));
  await page.reload();await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap();await page.locator('.lake-room[data-transition=ready]').waitFor({timeout:120000});
  assert.equal((await saved(page)).money,9);
  assert.match(await plain(page.frameLocator('.lake-room__frame').locator('#speech-line')),/仲間が担いで/);
  console.log(engine,'rescue reload no second penalty');
 });
 const home=JSON.parse(fs.readFileSync(new URL('../game/runtime/home-study/plans.json',import.meta.url))),plan=makePlans(home.fish,home).inn,[,x,z]=plan.targets.find(([n])=>n==='受付');
 await run({...checkpoint('lake',roomExteriorPoint('lake','inn'),2),money:9,combatVitals:{hp:1,mp:7,items:0},interior:{id:'inn',x,z,heading:Math.PI}},async page=>{
  await page.locator('.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:120000});
  const frame=page.frameLocator('.lake-room__frame');await frame.locator('#view[data-ready=true]').waitFor({timeout:120000});
  await frame.locator('#screen').tap({position:{x:180,y:300}});
  const service=frame.locator('#room-service[open]');await service.waitFor({timeout:30000});
  const btn=service.locator('[data-confirm]');assert.equal(await plain(btn),'賄いをいただく');await btn.tap();
  assert.match(await plain(service.locator('[data-result]')),/半分まで回復/);
  assert.equal(await btn.isDisabled(),true);
  await page.screenshot({path:'test-results/'+engine+'-defeat-meal.png'});
  await service.locator('[data-room-record]').tap();const dlg=frame.locator('.save-slot-dialog[open]');await dlg.waitFor();await dlg.locator('[data-save-slot="1"]').tap();
  await dlg.locator('[data-save-confirm]').waitFor();await dlg.locator('.save-actions button').last().tap();
  await page.waitForFunction(k=>!!localStorage.getItem(k),saveKey('record',1));const r=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('record',1));
  assert.equal(r.money,9);assert.equal(r.lastInn,LAKE_INN);assert.equal(r.combatVitals.hp,Math.ceil(heroGrowth(r.heart).hp/2));assert.equal(r.combatVitals.mp,Math.max(7,Math.ceil(heroGrowth(r.heart).mp/2)));assert.equal(r.shirotaeProgress.hp,18);assert.equal(r.shirotaeProgress.mp,12);
  console.log(engine,'meal and actual visited inn persisted',JSON.stringify({money:r.money,hp:r.combatVitals.hp,mp:r.combatVitals.mp,white:r.shirotaeProgress.hp,whiteMP:r.shirotaeProgress.mp,lastInn:r.lastInn}));
 });
}finally{await browser.close();}
