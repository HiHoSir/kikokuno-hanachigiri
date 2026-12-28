// Test only in isolated browser storage, against the actual public build.
// Serve dist-release on 8766; run SAVE_ENGINE=webkit node tools/save-slots-browser-smoke.mjs.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint,locations} from './party-qa-fixtures.mjs';
import {writeRecord,writeSuspend,saveKey} from '../game/suspend.mjs';
import {roomExteriorPoint} from '../game/room-entrances.mjs';
import {makePlans} from '../game/runtime/lake-interior-3d/plans.mjs';
const base=process.env.SAVE_TEST_URL||'http://127.0.0.1:8766/game/';
fs.mkdirSync('test-results',{recursive:true});
const seed=(build)=>{const data={};const d={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};build(d);return data;};
const field=checkpoint(...locations.find(([z])=>z==='world'),2);
const outdoor=seed(d=>{
 assert.ok(writeRecord(d,{...field,money:111}));
 assert.ok(writeSuspend(d,field));
 assert.ok(writeSuspend(d,{...field,money:222},false,3));
});
const home=JSON.parse(fs.readFileSync(new URL('../game/runtime/home-study/plans.json',import.meta.url)));
const plan=makePlans(home.fish,home).inn,[,x,z]=plan.targets.find(([name])=>name==='受付');
const indoor=seed(d=>assert.ok(writeSuspend(d,{...checkpoint('lake',roomExteriorPoint('lake','inn'),2),interior:{id:'inn',x,z,heading:Math.PI}})));
const engines={chromium,webkit};
for(const [name,engine] of Object.entries(engines).filter(([n])=>!process.env.SAVE_ENGINE||n===process.env.SAVE_ENGINE)){
 const browser=await engine.launch();
 async function session(data,run){
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],native=[],http=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{native.push(d.type());void d.dismiss();});
  page.on('response',r=>{if(r.status()>=400)http.push([r.status(),r.url()]);});
  try{
   await context.addInitScript(data=>{
    if(!localStorage.getItem('save-test-seeded')){for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);localStorage.setItem('save-test-seeded','1');}
    const ac=AudioContext.prototype,suspend=ac.suspend,set=Storage.prototype.setItem;
    window.audioSuspends=0;ac.suspend=function(...args){window.audioSuspends++;return suspend.apply(this,args);};
    Storage.prototype.setItem=function(key,value){if(window.failSave&&key.startsWith('hanachigiri:story:suspend'))throw new DOMException('Full','QuotaExceededError');return set.call(this,key,value);};
   },data);
   await page.goto(base+'?graphics=balanced');
   await page.locator('#game[data-ready=true]').waitFor({timeout:150000});
   await run(page);
   assert.deepEqual(errors,[]);assert.deepEqual(native,[]);assert.deepEqual(http,[]);
   assert.equal(await page.evaluate(()=>window.audioSuspends),0);
  }finally{await context.close();}
 }
 const screen=(page,suffix)=>page.screenshot({path:'test-results/'+name+'-save-'+suffix+'.png'});
 const saved=(page,kind,slot)=>page.evaluate(key=>localStorage.getItem(key),saveKey(kind,slot));
 try{
  await session(outdoor,async page=>{
   await page.locator('#opening-resume').tap();const dlg=page.locator('.save-slot-dialog[open]');
   await dlg.waitFor();assert.ok(await dlg.locator('[data-save-slot="2"]').isDisabled());
   await screen(page,'title');await dlg.locator('[data-save-slot="1"]').tap();
   await page.locator('#game[data-cinema=done]').waitFor({timeout:120000});
   const panel=page.locator('#hero-status-panel');await page.locator('#hero-status-button').tap({timeout:60000});
   await panel.locator('[data-field-command=record]').tap();
   await panel.locator('#write-record').tap();await dlg.waitFor();await screen(page,'record-portrait');
   await dlg.locator('[data-save-slot="1"]').tap();await dlg.locator('[data-save-confirm]').waitFor();
   await page.setViewportSize({width:852,height:393});await screen(page,'confirm-landscape');
   await dlg.locator('.save-actions button').first().tap();await dlg.locator('.save-actions button').first().tap();
   assert.equal(await saved(page,'record',1),outdoor[saveKey('record')]);
   await panel.locator('#write-record').tap();await dlg.locator('[data-save-slot="2"]').tap();
   await page.waitForFunction(key=>!!localStorage.getItem(key),saveKey('record',2));
   assert.equal(JSON.parse(await saved(page,'record',2)).money,91);
   assert.equal(await saved(page,'record',1),outdoor[saveKey('record')]);
   await panel.locator('[data-menu-close]').tap();await panel.locator('[data-field-command=suspend]').tap();
   await panel.locator('#suspend').tap();
   await page.locator('#opening-resume').waitFor({state:'visible',timeout:60000});
   assert.ok(await saved(page,'suspend',2));assert.equal(await saved(page,'suspend',1),outdoor[saveKey('suspend')]);
   await page.locator('#opening-record').tap();await dlg.locator('[data-save-slot="2"]').tap();
   await page.locator('#game[data-cinema=done]').waitFor({timeout:120000});
  });
  console.log(name,'public title, field slots, cancellation, rotation, resume, legacy preserved');
  await session(indoor,async page=>{
   await page.locator('#opening-resume').tap();
   await page.locator('.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:120000});
   const frame=page.frameLocator('.lake-room__frame');await frame.locator('#view[data-ready=true]').waitFor({timeout:120000});
   await frame.locator('#screen').tap({position:{x:180,y:300}});
   const service=frame.locator('#room-service[open]');await service.waitFor({timeout:20000});
   const labels=await service.locator('[data-stats]').evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent;});
   assert.match(labels,/体力 [0-9]+\/[0-9]+/);
   await service.locator('[data-room-record]').tap();const dlg=frame.locator('.save-slot-dialog[open]');await dlg.waitFor();await screen(page,'inn-portrait');
   await dlg.locator('[data-save-slot="2"]').tap();
   await page.waitForFunction(key=>!!localStorage.getItem(key),saveKey('record',2));
   assert.equal(JSON.parse(await saved(page,'record',2)).interior.id,'inn');
   await service.locator('[data-room-record]').tap();await dlg.locator('[data-save-slot="2"]').tap();
   await page.setViewportSize({width:852,height:393});await screen(page,'inn-landscape');
   const prior=await saved(page,'record',2);await dlg.locator('.save-actions button').first().tap();await dlg.locator('.save-actions button').first().tap();
   assert.equal(await saved(page,'record',2),prior);
   await page.evaluate(()=>window.failSave=true);await service.locator('[data-confirm]').tap();
   await frame.locator('.save-write-notice').waitFor({timeout:30000});
   assert.equal(await saved(page,'suspend',2),null);assert.equal(await saved(page,'suspend',1),indoor[saveKey('suspend')]);
  });
  console.log(name,'inn slots, overwrite cancel, storage quota failure, original preserved, no native confirmation/suspend');
 }finally{await browser.close();}
}
