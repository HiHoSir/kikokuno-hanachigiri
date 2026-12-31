// Starts at a reachable berth (the actual voyage is covered by pure steering tests).
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {INNER_ISLET,FOREST_TIDE_COVE} from '../game/inner-detours.mjs';
import {MOON_SHELLS} from '../game/moon-shells.mjs';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld} from '../game/wind-field-model.mjs';
import {innerShoreAt,innerBoatFrame} from '../game/inner-sea-route.mjs';
const cove=process.env.DETOUR_CASE==='cove',prefix=cove?'cove':'islet';
const first=Object.keys(MOON_SHELLS).find(k=>!MOON_SHELLS[k].afterDiscovery),berth=cove?{x:250,z:58.4,yaw:Math.PI/2}:{x:246,z:51.7,yaw:Math.PI/2},port=innerShoreAt(berth,innerSeaTerrain,innerSeaFootWalkable,2);assert.ok(port);
const state={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),innerSail:berth,windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu',first]},bytes={};assert.ok(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},state));
fs.mkdirSync('test-results',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
const g=page.locator('#game'),snap=n=>page.screenshot({path:'test-results/'+prefix+'-'+n+'.png',timeout:120000}),wait=s=>page.locator(s).waitFor();
async function walk(q){const target=toContinuousWorld(q),held=new Set(),until=Date.now()+120000;try{for(;;){const p=await g.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw})),dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<.24)return;if(Date.now()>until)throw Error('walk blocked '+JSON.stringify({p,target}));const side=(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))/d,down=(-dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/d,next=new Set();if(Math.abs(side)>.35)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.35)next.add(down>0?'ArrowDown':'ArrowUp');for(const k of held)if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}for(const k of next)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}await page.waitForTimeout(100);}}finally{for(const k of held)await page.keyboard.up(k);}}
async function obtain(id){await wait('#game[data-at="'+id+'"]');await page.keyboard.press('e');await wait('#story:not([hidden])');console.log(id,await page.locator('#line').textContent());await page.keyboard.press('e');await page.locator('#story').waitFor({state:'hidden'});}
try{
 await ctx.addInitScript(b=>{for(const[k,v]of Object.entries(b))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
 await page.goto(process.env.FOREST_QA_URL+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded'});await wait('#game[data-ready=true]');await page.locator('#opening-resume:not([disabled])').tap();await wait('#game[data-cinema=done][data-at=shore-dock]');await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.partyShirotae??'null')?.ready);await snap('afloat');await page.keyboard.press('e');await wait('#game[data-inner-sail=ashore][data-inner-vessel-dock=shore]');await snap('landed');console.log('actual landed',await g.getAttribute('data-inner-mooring'));
 const shell=cove?FOREST_TIDE_COVE.shell:INNER_ISLET.shell,treasure=cove?{x:252.9,z:62.6}:INNER_ISLET.charm,shellId=cove?'moon-shell-forest-tide-cove':'moon-shell-inner-islet',lootId=cove?'forest-tide-cove-chest':'inner-islet-tide-knot';
 if(cove){await walk(shell);await obtain(shellId);await walk(treasure);await obtain(lootId);await snap('chest');}
 else{await walk(treasure);await obtain(lootId);await snap('shrine');await walk(shell);await obtain(shellId);}
 await page.setViewportSize({width:393,height:852});await snap('portrait');await page.setViewportSize({width:852,height:393});
 // Return via the same unobstructed path, keep original mooring.
 await walk(cove?shell:treasure);await walk(port.board);
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await wait('#opening-resume:not([disabled])');
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));for(const id of [lootId,shellId])assert.ok(saved.handled.includes(id),id);if(cove)assert.equal(saved.money,state.money+180);assert.deepEqual(saved.innerMooring,{berth:port.berth,board:port.board});console.log('loot and landing saved');
 await page.locator('#opening-resume').tap();await wait('#game[data-cinema=done][data-at=shore-dock]');await page.keyboard.press('e');await page.waitForFunction(()=>document.querySelector('#game').dataset.innerSail!=='ashore');assert.deepEqual(JSON.parse(await g.getAttribute('data-inner-sail')),berth);await snap('reboarded');assert.deepEqual(errors,[]);console.log('full detour reward and boarding cycle verified');
}catch(e){console.error(e.message,errors);await snap('failure').catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
