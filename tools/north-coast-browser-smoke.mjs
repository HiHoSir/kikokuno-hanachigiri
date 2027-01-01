// Actual browser input from open water, land, explore, suspend, reload and
// reboard. Only the starting journey checkpoint is supplied by the fixture.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import binary from '@sparticuz/chromium';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld} from '../game/wind-field-model.mjs';
import {innerShoreAt,innerBoatFrame} from '../game/inner-sea-route.mjs';
import {roadsideInputYaw} from '../game/walking-camera.mjs';

const boat={x:48,z:112.8,yaw:0};assert.equal(innerShoreAt(boat,innerSeaTerrain,innerSeaFootWalkable),null);
const initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(boat).hero),2),innerSail:boat,windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']},bytes={};
assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},initial));
mkdirSync('screens',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??await binary.executablePath(),args:binary.args});
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
const page=await ctx.newPage(),g=page.locator('#game'),errors=[];
page.on('pageerror',e=>errors.push(e.message));
const wait=sel=>page.locator(sel).waitFor({timeout:150000}),a=n=>g.getAttribute('data-'+n),pos=()=>g.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
const snap=async n=>{await page.waitForFunction(()=>{const d=document.querySelector('#game')?.dataset;return d?.hero==='3d'&&JSON.parse(d?.partyShirotae??'null')?.ready===true;},{},{timeout:150000});await page.screenshot({path:'screens/north-coast-'+n+'.png',timeout:150000});};
async function steer(target,read=pos,stop=async()=>false,epsilon=.13){
 const held=new Set(),until=Date.now()+120000;
 try{while(Date.now()<until){
  if(await stop())return;
  const p=await read(),dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<epsilon)return;
  const yaw=roadsideInputYaw(await pos(),'world'),side=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d,down=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))/d,next=new Set();
  if(Math.abs(side)>.30)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.30)next.add(down>0?'ArrowDown':'ArrowUp');
  for(const k of [...held])if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}
  for(const k of next){if(!held.has(k)){await page.keyboard.down(k);held.add(k);}}
  await page.waitForTimeout(80);
 }throw Error('movement failed '+JSON.stringify({target,p:await read()}));}
 finally{for(const k of held)await page.keyboard.up(k);}
}
try{
 await ctx.addInitScript(bytes=>{for(const[k,v]of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
 await page.goto((process.env.NORTH_COAST_TEST_URL??'http://127.0.0.1:8918/game/')+'?graphics=balanced&qa=1',{waitUntil:'domcontentloaded',timeout:150000});
 await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');await page.locator('#opening-resume').tap();
 await wait('#game[data-cinema=done][data-zone=world]');assert.notEqual(await a('at'),'shore-dock');
 await snap('open-water-landscape');
 await steer({x:48,z:116.2},async()=>JSON.parse(await a('inner-sail')),async()=>await a('at')==='shore-dock');
 await wait('#game[data-at=shore-dock]');
 const berth=JSON.parse(await a('inner-sail')),port=innerShoreAt(berth,innerSeaTerrain,innerSeaFootWalkable);assert(port);assert(Math.hypot(berth.x-boat.x,berth.z-boat.z)>.5);
 await snap('approach-landscape');await page.keyboard.press('e');await wait('#game[data-inner-sail=ashore][data-inner-vessel-dock=shore]');
 const mooring=JSON.parse(await a('inner-mooring'));assert.deepEqual(mooring.berth,berth);assert.deepEqual(mooring.board,port.board);
 const p=await pos(),start=toContinuousWorld(port.board);assert(Math.hypot(p.x-start.x,p.z-start.z)<.03);
 await snap('landed-landscape');await page.setViewportSize({width:393,height:852});await snap('landed-portrait');
 const [dx,dz]=port.forward;await steer({x:p.x+dx*.8,z:p.z+dz*.8});
 const moved=await pos();assert(Math.hypot(moved.x-p.x,moved.z-p.z)>.5);
 await snap('walked-portrait');await page.setViewportSize({width:852,height:393});
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await wait('#opening-resume:not([disabled])');
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));assert.deepEqual(saved.innerMooring,mooring);
 await page.locator('#opening-resume').tap();await wait('#game[data-cinema=done][data-inner-sail=ashore][data-inner-vessel-dock=shore]');assert.deepEqual(JSON.parse(await a('inner-mooring')),mooring);assert.deepEqual(await pos(),moved);
 await steer(p, pos,async()=>await a('at')==='shore-dock');await wait('#game[data-at=shore-dock]');await page.keyboard.press('e');
 await page.waitForFunction(()=>document.querySelector('#game').dataset.innerSail!=='ashore',{},{timeout:60000});
 assert.deepEqual(JSON.parse(await a('inner-sail')),berth);await snap('reboarded-landscape');
 assert.deepEqual(errors,[]);console.log('PASS real steer, shoreline landing, 3D walk, exact save and reload, actual reboarding, no JS errors',JSON.stringify({boat,berth,port,moved}));
}catch(e){console.error(e,errors,await g.evaluate(e=>({...e.dataset})).catch(()=>null));await page.screenshot({path:'screens/north-coast-failure.png',timeout:150000}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
