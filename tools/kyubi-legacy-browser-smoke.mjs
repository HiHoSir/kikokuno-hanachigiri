// QA reproduction: copy this file to game repo root as kyubi-legacy-browser.mjs.
// Keep actual release artifact at ../kyubi-legacy-c8ea and Chromium in ../kyubi-qa.
// Serve common parent on port 8897; review repo folder name kyubi-event-work.
// Initial writer and claim are from the exact published c8ea artifact.
// New release is only loaded after the old app itself suspends.
// A corrected hidden-state wait must be rerun to validate the final duplicate UI check.
import bin from '../kyubi-qa/node_modules/@sparticuz/chromium/build/index.js';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {writeSuspend as writeOld,loadSuspend as loadOld,saveKey} from '../kyubi-legacy-c8ea/game/suspend.mjs';
import {claimLoot as claimOld} from '../kyubi-legacy-c8ea/game/exploration-loot.mjs';
import {MOON_SHELLS as oldShells} from '../kyubi-legacy-c8ea/game/moon-shells.mjs';
import {heroGrowth} from '../kyubi-legacy-c8ea/game/hero-growth.mjs';
import {createShirotaeProgress} from '../kyubi-legacy-c8ea/game/shirotae-growth.mjs';
import {equipmentEmpty} from '../kyubi-legacy-c8ea/game/equipment.mjs';
import {loadSuspend} from './game/suspend.mjs';
import {moonShellCount} from './game/moon-shells.mjs';
import {countItem} from './game/inventory.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const bytes={},storage={setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null};
let state={zone:'tenyo',x:-.65,z:9.8,face:[-1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:91,combatVitals:{hp:heroGrowth(150).hp-2,mp:10,items:0},equipment:equipmentEmpty(),windFlags:3,shirotaeProgress:{...createShirotaeProgress(),hp:12,mp:7}};
for(const id of Object.keys(oldShells)){const r=claimOld(id,state.handled,state.combatVitals,state.equipment,state.money);assert.equal(r.status,'opened');state={...state,handled:r.handled,combatVitals:r.vitals,equipment:r.equipment,money:r.money};}
assert(writeOld(storage,state,false,2));const key=saveKey('suspend',2);
const browser=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});
const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));
const wait=sel=>page.locator(sel).waitFor({state:sel.includes('[hidden]')?'attached':'visible',timeout:120000}),shot=async n=>{await page.screenshot({path:'screens/'+n+'.png',timeout:120000});console.log('saved',n);};
const read=async reader=>{const raw=await page.evaluate(k=>localStorage.getItem(k),key);assert(raw);return reader({getItem:()=>raw},false,2);};
const open=async dir=>{await page.goto('http://127.0.0.1:8897/'+dir+'/game/?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');};
const resume=async(legacy=false)=>{await page.locator('#opening-resume').tap();await wait('#game[data-cinema=done][data-zone=tenyo][data-hero="3d"]');if(!legacy)await page.waitForFunction(()=>{try{return JSON.parse(document.querySelector('#game').dataset.partyShirotae).ready===true;}catch{return false;}},{},{timeout:120000});else await page.waitForTimeout(2000);console.log('resumed',legacy?'published':'review');};
const suspend=async()=>{await page.locator('#hero-status-button:not([disabled])').tap();await wait('#hero-status-panel[open]');await page.locator('[data-field-command="suspend"]').tap();await page.locator('#suspend').tap();await wait('#game[data-cinema=waiting]');};
const spoken=()=>page.locator('#line').evaluate(e=>{const copy=e.cloneNode(true);for(const rt of copy.querySelectorAll('rt,rp'))rt.remove();return copy.textContent;});
const advance=async()=>{const box=await page.locator('#story').boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await page.waitForTimeout(450);};
try {
 await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},bytes);
 await open('kyubi-legacy-c8ea');await resume(true);assert.notEqual(await page.locator('#game').getAttribute('data-at'),'tenyo-kyubi');
 await suspend();const oldActual=await read(loadOld);assert(oldActual);assert.equal(oldActual.handled.filter(x=>x.startsWith('moon-shell')).length,3);console.log('old app suspended',JSON.stringify(oldActual.handled));await shot('kyubi-legacy-old-title-suspended');
 await open('kyubi-event-work');await resume();await wait('#game[data-at="tenyo-kyubi"]');await shot('kyubi-legacy-new-resumed');
 await page.touchscreen.tap(190,400);await wait('#story:not([hidden])');await shot('kyubi-legacy-new-reunion');
 let pages=[];for(let i=0;i<20;i++){if(!await page.locator('#story').isVisible())break;pages.push(await spoken());await advance();}
 console.log('reunion pages',JSON.stringify(pages));assert(pages.some(x=>x.includes('久しいな')),JSON.stringify(pages));assert(pages.some(x=>x.includes('霊水')));assert(pages.some(x=>x.includes('月白の根付')));await wait('#story[hidden]');
 await suspend();const updated=await read(loadSuspend);assert(updated);assert.equal(moonShellCount(updated.handled),3);assert.equal(countItem(updated.combatVitals,'bag','spiritWater'),1);assert.equal(updated.equipment.bag.moonShellNetsuke,1);assert.deepEqual(updated.shirotaeProgress,oldActual.shirotaeProgress);assert.equal(updated.money,oldActual.money);console.log('new app suspended flags',JSON.stringify(updated.handled));
 await resume();await wait('#game[data-at="tenyo-kyubi"]');await page.touchscreen.tap(190,400);await wait('#story:not([hidden])');
 let repeat=[];for(let i=0;i<8;i++){if(!await page.locator('#story').isVisible())break;repeat.push(await spoken());await advance();}await wait('#story[hidden]');assert(repeat.some(x=>x.includes('3')));assert(!repeat.some(x=>x.includes('手に入れた')));
 await suspend();const end=await read(loadSuspend);assert.deepEqual(end.handled,updated.handled);assert.deepEqual(end.equipment,updated.equipment);assert.deepEqual(end.combatVitals,updated.combatVitals);assert.deepEqual(errors,[]);console.log('actual old-title suspend → new-title resume → reunion/rewards → suspend/reload/repeat passed',JSON.stringify(repeat));await shot('kyubi-legacy-new-verified-title');
}catch(e){console.error(e,errors);await page.screenshot({path:'screens/kyubi-legacy-failure.png',timeout:30000}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
