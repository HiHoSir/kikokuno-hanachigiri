// Native game entry-point regression across every currently implemented
// outdoor zone, using isolated saves. The two extra fixture slots do not
// constitute playable characters; do not seed invented join flags.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {locations,checkpoint} from './party-qa-fixtures.mjs';
import fs from 'node:fs';
import {roomPlotsFor,roomExteriorPoint,roomTemplateFor} from '../game/room-entrances.mjs';
import {makePlans} from '../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {writeSuspend} from '../game/suspend.mjs';
const engines={chromium,webkit};
const engine=process.env.PARTY_ENGINE??'webkit';
if(!engines[engine])throw Error('Unknown engine '+engine);
const base=new URL('.',process.env.MAP_TEST_URL??'http://127.0.0.1:8765/classic.html').href;
const selected=process.env.PARTY_MATRIX_ZONE;
const sizes=process.env.PARTY_MATRIX_SIZE?[Number(process.env.PARTY_MATRIX_SIZE)]:[1,2];
const roomFilter=process.env.PARTY_MATRIX_ROOM;
const data=JSON.parse(fs.readFileSync(new URL('../prototypes/current/dist/home-study/plans.json',import.meta.url)));
const plans=makePlans(data.fish,data);
const cases=roomFilter?['valley','lake','earth','bridge-village','east-port'].filter(zone=>!selected||selected===zone).flatMap(zone=>roomPlotsFor(zone).filter(plot=>roomFilter==='all'||plot.id===roomFilter).flatMap(plot=>{
 const p=roomExteriorPoint(zone,plot.id),plan=plans[roomTemplateFor(zone,plot.id)],[x,z]=plan.spawn;
 return sizes.map(n=>({zone,p,n,interior:{id:plot.id,x,z,heading:.73}}));
})):locations.filter(([zone])=>!selected||selected===zone).flatMap(([zone,p])=>sizes.map(n=>({zone,p,n})));
assert.ok(cases.length&&sizes.every(n=>n===1||n===2),'unknown zone or unsupported party size');
const browser=await engines[engine].launch(),results=[];
try{
 for(const {zone,p,n,interior} of cases){
  let saved;const disk={setItem:(_k,v)=>{saved=v},getItem:()=>null};
  assert.ok(writeSuspend(disk,{...checkpoint(zone,p,n),...(interior?{interior}:{})}),zone);
  const context=await browser.newContext({viewport:n===2?{width:393,height:852}:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await context.addInitScript(data=>localStorage.setItem('hanachigiri:story:suspend',data),saved);
   await page.goto(base+'game/index.html?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   await page.locator('#opening-resume').tap({timeout:30000});
   const expected=zone==='windfield'?'world':zone;
   await page.locator('#game[data-zone='+expected+'][data-cinema=done]').waitFor({timeout:90000});
   if(interior){
    await page.locator('.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:120000});
    const frame=page.frameLocator('.lake-room__frame');
    const view=frame.locator('#view[data-ready=true][data-heading]');
    await view.waitFor({timeout:90000});
    assert.equal(Number(await view.getAttribute('data-x')),interior.x);
    assert.equal(Number(await view.getAttribute('data-z')),interior.z);
    assert.ok(Math.abs(Number(await view.getAttribute('data-heading'))-interior.heading)<.001,'actual instance heading restored');
    if(n===2){
     await view.evaluate(el=>new Promise((resolve,reject)=>{const start=performance.now();function poll(){try{const rows=JSON.parse(el.dataset.partyPose);if(rows.length===1&&rows[0].id==='shirotae'&&rows[0].ready&&rows[0].clear&&rows[0].visible){resolve();return;}}catch{}if(performance.now()-start>90000){reject(Error('room follower not ready/visible: '+el.dataset.partyPose));return;}requestAnimationFrame(poll);}poll();}));
    }else assert.deepEqual(JSON.parse(await view.getAttribute('data-party-pose')),[]);
   }else if(n===2){
    // The pose must be computed by the actual rendered stage's ground
    // callback; a successful save parse on its own cannot catch this.
    await page.waitForFunction(()=>{try{const d=document.querySelector('#game').dataset,p=JSON.parse(d.partyShirotae),q=JSON.parse(d.partyPose);return p.ready===true&&[q.x,q.y,q.z].every(Number.isFinite);}catch{return false;}},{},{timeout:90000});
    assert.equal(JSON.parse(await page.locator('#game').getAttribute('data-party-shirotae')).hp,12);
   }else await page.waitForFunction(()=>document.querySelector('#game').dataset.partyShirotae==='none',{},{timeout:30000});
   assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved,'resume does not rewrite an existing checkpoint');
   assert.deepEqual(errors,[]);
   results.push({zone,n,interior,passed:true});console.log('PASS',zone,interior?.id??'',n);
  }catch(e){results.push({zone,n,interior,passed:false});console.error('FAIL',zone,interior?.id??'',n,e.message,errors);}
  finally{await context.close();}
 }
}finally{await browser.close();}
const passed=results.filter(r=>r.passed).length;
console.log(engine+' real game resume matrix: '+passed+'/'+cases.length);
assert.equal(passed,cases.length);
