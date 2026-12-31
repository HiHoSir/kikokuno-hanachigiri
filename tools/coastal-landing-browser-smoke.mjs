import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld} from '../game/wind-field-model.mjs';
import {innerShoreAt,innerBoatFrame} from '../game/inner-sea-route.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('screens',{recursive:true});
const berth={x:148.5,z:180.5,yaw:Math.PI/2},port=innerShoreAt(berth,innerSeaTerrain,innerSeaFootWalkable,2);assert(port);
const initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),innerSail:berth,windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']},bytes={};assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},initial));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const wait=async(sel)=>page.locator(sel).waitFor({timeout:120000}),g=page.locator('#game'),tap=()=>page.touchscreen.tap(426,190),snap=async n=>{await page.waitForFunction(()=>{const d=document.querySelector('#game')?.dataset;return d?.hero==='3d'&&JSON.parse(d?.partyShirotae??'null')?.ready===true;},{},{timeout:120000});await page.waitForTimeout(1600);return page.screenshot({path:'screens/'+n+'.png',timeout:120000});};
const pos=async()=>({x:+await g.getAttribute('data-x'),z:+await g.getAttribute('data-z')});
try{
 await ctx.addInitScript(bytes=>{for(const[k,v]of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
 await page.goto((process.env.SHORE_TEST_URL??'http://127.0.0.1:8886/game/')+'?graphics=balanced&qa=1&v=shoreLanding1',{waitUntil:'domcontentloaded',timeout:120000});await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');await page.locator('#opening-resume').tap();await wait('#game[data-cinema=done][data-zone=world][data-at=shore-dock]');await snap('coast-afloat');
 assert.deepEqual(JSON.parse(await g.getAttribute('data-inner-sail')),berth);await tap();await wait('#game[data-inner-sail=ashore][data-inner-vessel-dock=shore]');await snap('coast-landed');
 const mooring=JSON.parse(await g.getAttribute('data-inner-mooring'));assert.deepEqual(mooring.berth,berth);assert.deepEqual(mooring.board,port.board);
 const p=await pos();assert(Math.hypot(p.x-toContinuousWorld(port.board).x,p.z-toContinuousWorld(port.board).z)<.03);console.log('landed on real dry ground',p,mooring);
 for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){await page.keyboard.down(key);try{await page.waitForFunction(p=>{const d=document.querySelector('#game').dataset;return Math.hypot(+d.x-p.x,+d.z-p.z)>.12},p,{timeout:16000});}catch{}finally{await page.keyboard.up(key);}const q=await pos();console.log('movement',key,q);if(Math.hypot(q.x-p.x,q.z-p.z)>.12)break;}
 const moved=await pos();assert(Math.hypot(moved.x-p.x,moved.z-p.z)>.10,'party must actually walk on shore');assert.equal(await g.getAttribute('data-inner-sail'),'ashore');assert.deepEqual(JSON.parse(await g.getAttribute('data-inner-mooring')),mooring);await snap('coast-walked');console.log('walked with vessel left at berth',moved);
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await wait('#opening-resume:not([disabled])');const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));assert.deepEqual(saved.innerMooring,mooring);assert.equal(saved.innerVesselDock,'shore');console.log('suspend persisted mooring',saved.innerMooring);
 await page.locator('#opening-resume').tap();await wait('#game[data-cinema=done][data-inner-sail=ashore][data-inner-vessel-dock=shore]');await snap('coast-resumed');assert.deepEqual(JSON.parse(await g.getAttribute('data-inner-mooring')),mooring);assert.deepEqual(await pos(),moved);
 await wait('#game[data-at=shore-dock]');await tap();await page.waitForFunction(()=>document.querySelector('#game').dataset.innerSail!=='ashore',{},{timeout:60000});assert.deepEqual(JSON.parse(await g.getAttribute('data-inner-sail')),berth);await snap('coast-reboarded');console.log('reboarded exact unchanged berth');
 assert.deepEqual(errors,[]);console.log('JS errors 0; 3D hero and party models loaded before every screenshot');
}catch(e){console.error(errors);await page.screenshot({path:'screens/coast-failure.png'}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
