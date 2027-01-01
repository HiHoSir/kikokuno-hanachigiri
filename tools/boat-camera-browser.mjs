import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import binary from '@sparticuz/chromium';
import {checkpoint} from './party-qa-fixtures.mjs';
import {innerBoatFrame,innerHullClear} from '../game/inner-sea-route.mjs';
import {toContinuousWorld,innerSeaTerrain} from '../game/wind-field-model.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth} from '../game/shirotae-growth.mjs';
const berth={x:112,z:124,yaw:0},heart=6200,whiteHeart=2200;assert(innerHullClear(berth,innerSeaTerrain));
const hero=heroGrowth(heart),white=shirotaeGrowth(whiteHeart),initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),heart,money:300,combatVitals:{hp:hero.hp,mp:hero.mp,items:0},shirotaeProgress:{heart:whiteHeart,hp:white.hp,mp:white.mp},innerSail:berth,windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']},bytes={};
assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},initial));
const prefix=process.env.BOAT_CAMERA_TAG??'after';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??await binary.executablePath(),args:[...binary.args,'--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const g=page.locator('#game'),attr=n=>g.getAttribute('data-'+n),wait=sel=>page.locator(sel).waitFor({timeout:150000});
mkdirSync('screens',{recursive:true});
const snap=async label=>{await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.hero==='3d'&&JSON.parse(d.partyShirotae??'null')?.ready===true;},null,{timeout:150000});await page.waitForTimeout(600);await page.screenshot({path:'screens/boat-camera-'+prefix+'-'+label+'.png',timeout:150000});console.log(label,await attr('field-camera'),await attr('camera-clearance'),await attr('party-pose'),await attr('inner-sail'));if(prefix==='after')assert(JSON.parse(await attr('boat-camera-clearance')).clear);};
try{
 await ctx.addInitScript(bytes=>{if(location.origin==='null')return;for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
 await page.goto((process.env.BOAT_CAMERA_URL??'http://127.0.0.1:8933/game/')+'?graphics=balanced&qa=1',{waitUntil:'domcontentloaded',timeout:150000});
 await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');await page.locator('#opening-resume').tap({timeout:150000});await wait('#game[data-cinema=done][data-zone=world]');
 assert.deepEqual(JSON.parse(await attr('inner-sail')),berth);await snap('landscape');await page.setViewportSize({width:393,height:852});await snap('portrait');
 if(prefix==='after'){await page.setViewportSize({width:852,height:393});const start=JSON.parse(await attr('inner-sail'));await page.keyboard.down('ArrowRight');try{await page.waitForFunction(p=>{const q=JSON.parse(document.querySelector('#game').dataset.innerSail);return Math.hypot(q.x-p.x,q.z-p.z)>5;},start,{timeout:150000});}finally{await page.keyboard.up('ArrowRight');}const p=JSON.parse(await attr('inner-sail'));assert(innerHullClear(p,innerSeaTerrain));await snap('navigated');assert.equal(await attr('zone'),'world');}
 assert.deepEqual(errors,[]);
}catch(e){console.error(errors,await g.evaluate(el=>({...el.dataset})).catch(()=>null));throw e;}finally{await ctx.close();await browser.close();}
