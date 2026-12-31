// Actual production room entry via ordinary suspended saves, not a mock bridge.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {roomTemplateFor,roomExteriorPoint} from '../game/room-entrances.mjs';
import {roomResidents} from '../game/runtime/lake-interior-3d/residents.mjs';
import {makePlans} from '../game/runtime/lake-interior-3d/plans.mjs';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const engine=process.env.NPC_ENGINE==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const data=JSON.parse(fs.readFileSync(new URL('../game/runtime/home-study/plans.json',import.meta.url))),plans=makePlans(data.fish,data);
const base=(process.env.MAP_TEST_URL??'http://127.0.0.1:8897').replace(/\/$/,'');
const cases=[
 ['lake-tea-before','lake','tea',false,false],
 ['lake-tea-after','lake','tea',true,true],
 ['earth-tea-before','earth','tea',false,true],
 ['earth-tea-after','earth','tea',true,false],
 ['earth-inn-after','earth','inn',true,false],
 ['bridge-inn-before','bridge-village','bridge-inn',false,false],
 ['bridge-inn-after','bridge-village','bridge-inn',true,true],
 ['bridge-goods-after','bridge-village','bridge-tool-shop',true,false],
 ['east-goods-after','east-port','east-port-shop',true,true],
 ['woodwork-goods-after','woodwork-village','woodwork-goods',true,false],
];
function makeSave(zone,room,resolved){
 const p=roomExteriorPoint(zone,room),n=['bridge-village','east-port','woodwork-village'].includes(zone)&&resolved?2:1,save=checkpoint(zone,p,n);
 if(zone==='lake')Object.assign(save,{mizuchiResolved:resolved,mizuchiSeen:resolved,lakeCrossed:false,earthSeen:false,earthResolved:false,earthBell:false,earthBriefed:false,handled:resolved?['mizuchi-boss']:[]});
 if(zone==='earth'&&!resolved)Object.assign(save,{earthSeen:false,earthResolved:false,earthBell:false,earthBriefed:false,handled:['mizuchi-boss']});
 if(['bridge-village','east-port','woodwork-village'].includes(zone)&&resolved)Object.assign(save,{windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']});
 const id=roomTemplateFor(zone,room),npc=roomResidents(id,save.lakeCrossed,zone,room,save)[0];assert.ok(npc);
 const {x,z}=npc.approach,heading=Math.atan2(npc.x-x,npc.z-z);assert.ok(plans[id].clear(x,z));
 save.interior={id:room,x,z,heading};
 if(zone==='woodwork-village')save.innerVesselDock='forest';
 let bytes={};assert.ok(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},save),zone+room);
 return {bytes,npc,save};
}
fs.mkdirSync('screens',{recursive:true});
const withoutRuby=e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;};
try{
 for(const [name,zone,room,resolved,portrait] of cases){
  if(process.env.NPC_CASE&&!process.env.NPC_CASE.split(',').includes(name))continue;
  const {bytes,npc}=makeSave(zone,room,resolved),ctx=await browser.newContext({viewport:portrait?{width:393,height:852}:{width:852,height:393},hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
  try{
   await ctx.addInitScript(values=>{for(const [k,v] of Object.entries(values))if(!localStorage.getItem(k))localStorage.setItem(k,v);},bytes);
   await page.goto(base+'/game/?qa=1&graphics=balanced&v=npcContext1',{waitUntil:'domcontentloaded',timeout:120000});console.log(name,'navigated');
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap();console.log(name,'resumed');
   await page.locator('.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:120000});
   const frame=page.frameLocator('.lake-room__frame'),view=frame.locator('#view[data-ready=true]');await view.waitFor({timeout:120000});
   await frame.locator('#screen').tap();const speech=frame.locator('#speech:not([hidden])');await speech.waitFor({timeout:30000});
   assert.equal(await frame.locator('#speech-speaker').evaluate(withoutRuby),npc.name);
   assert.equal(await frame.locator('#speech-line').evaluate(withoutRuby),npc.line);
   console.log('conversation verified',name,npc.id,npc.line);
   await page.screenshot({path:'screens/npc-'+name+'.png',timeout:120000});
   assert.deepEqual(errors,[]);
   console.log('PASS',name,npc.id,npc.line);
  }catch(e){await page.screenshot({path:'screens/npc-'+name+'-fail.png',timeout:15000}).catch(()=>{});console.error(name,e.message,errors);throw e;}
  finally{await ctx.close();}
 }
}finally{await browser.close();}
console.log('NPC context actual room conversation verified');
