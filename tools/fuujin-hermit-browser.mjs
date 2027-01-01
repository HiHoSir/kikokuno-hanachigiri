// Real game smoke: natural landing, collection, physical door, authentic
// indoor teaching, suspended room + berth, then return outdoors. No QA grants.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import binary from '@sparticuz/chromium';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
import {innerBoatFrame} from '../game/inner-sea-route.mjs';
import {FUUJIN_HERMITAGE} from '../game/inner-detours.mjs';
import {roomExteriorPoint,roomPlotFor} from '../game/room-entrances.mjs';
import {interiorWalkingYaw} from '../game/interior-view.mjs';
const berth={x:162,z:125,yaw:0},initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu','moon-shell-west-cape'],innerSail:berth},bytes={};
assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},initial));
mkdirSync('screens',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??await binary.executablePath(),args:binary.args});
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const page=await ctx.newPage(),game=page.locator('#game'),errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error'&&/shader|glsl|webgl/i.test(m.text()))errors.push(m.text());});
const wait=sel=>page.locator(sel).waitFor({timeout:150000});
const a=n=>game.getAttribute('data-'+n);
const snap=n=>page.screenshot({path:'screens/fuujin-'+n+'.png',timeout:150000});
const roomFrame=()=>page.frameLocator('iframe.lake-room__frame');
const outer=page.locator('dialog.lake-room[open]');
const readOuter=()=>game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw}));
const readInner=()=>roomFrame().locator('#view').evaluate((e,yaw)=>({x:+e.dataset.x,z:+e.dataset.z,yaw}),interiorWalkingYaw);
const roomReady=async()=>{await wait('dialog.lake-room[data-transition=ready][data-in-room]');await roomFrame().locator('#view[data-ready=true][data-place=hermit]').waitFor({timeout:150000});};
async function steer(read,target,tolerance,stop=async()=>false,max=125000){
 const held=new Set();let last=null;const until=Date.now()+max;
 try{while(Date.now()<until){
  if(await stop())return;
  const q=await read(),dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);last=q;if(d<tolerance)return;
  const side=(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))/d,down=(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw))/d,next=new Set();
  if(Math.abs(side)>.29)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.29)next.add(down>0?'ArrowDown':'ArrowUp');
  for(const k of [...held])if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}
  for(const k of next){await page.keyboard.down(k);held.add(k);}
  await page.waitForTimeout(100);
 }throw Error('steering did not reach '+JSON.stringify({target,last}));}
 finally{for(const k of held)await page.keyboard.up(k);}
}
const walk=(x,z,t=.16)=>steer(readOuter,toContinuousWorld({x,z}),t);
const savedKey=saveKey('suspend',1);
try{
 await ctx.addInitScript(bytes=>{for(const[k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},bytes);
 await page.goto((process.env.FUUJIN_URL??'http://127.0.0.1:8923/game/')+'?graphics=balanced&qa=1',{waitUntil:'domcontentloaded',timeout:150000});
 await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');await page.locator('#opening-resume').tap({timeout:150000});
 await wait('#game[data-cinema=done][data-at=shore-dock]');await snap('approach-by-boat');
 await page.touchscreen.tap(426,190);await wait('#game[data-inner-sail=ashore][data-inner-vessel-dock=shore]');await snap('landed');console.log('landed',await readOuter(),await a('at'));
 assert.equal(await a('fuujin-learned'),'false');
 // Shell is near the landing but outside the boat reboard radius.
 const shell=toContinuousWorld(FUUJIN_HERMITAGE.shell);
 await steer(readOuter,{x:shell.x,z:shell.z-.12},.09);
 console.log('shell approach',await readOuter(),await a('at'));await wait('#game[data-at=moon-shell-hermit-cove]');await page.keyboard.press('e');
 await page.locator('#story:not([hidden])').waitFor({timeout:60000});
 await page.keyboard.press('e');await page.locator('#story').waitFor({state:'hidden',timeout:60000});
 for(const [x,z] of [[162,131],[161,133],[160,136],[160,139],[160,141.3],[158.28,141.27]])await walk(x,z);
 await snap('outdoor-hut');console.log('hut exterior',await readOuter());assert.equal(await a('fuujin-learned'),'false');
 const door=roomPlotFor('world','fuujin-hermit').door;
 await steer(readOuter,{x:door.x,z:door.front+.32},.04,()=>outer.isVisible());await roomReady();
 await snap('room-landscape');console.log('room entered',await readInner());
 await page.setViewportSize({width:393,height:852});await page.waitForTimeout(500);await snap('room-portrait');
 await page.setViewportSize({width:852,height:393});
 await roomFrame().locator('#screen').evaluate(e=>{e.tabIndex=0;e.focus();});
 await steer(readInner,{x:149,z:151},6,async()=>await roomFrame().locator('#target-marker').isVisible());
 await roomFrame().locator('#screen').tap();
 const speech=roomFrame().locator('#speech');await speech.waitFor({state:'visible',timeout:60000});
 const lineText=()=>roomFrame().locator('#speech-line').evaluate(el=>{const clone=el.cloneNode(true);clone.querySelectorAll('rt,rp').forEach(n=>n.remove());return clone.textContent;});
 assert.match(await lineText(),/よう来たな/);
 await snap('teaching');
 for(let i=0;i<3;i++){await speech.tap();await page.waitForTimeout(200);}
 assert.match(await lineText(),/会得した/);
 await speech.tap();await speech.waitFor({state:'hidden',timeout:60000});
 const last=await readInner();
 await roomFrame().locator('#room-menu').tap();await wait('#hero-status-panel[open]');
 await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();
 await wait('#opening-resume:not([disabled])');
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),savedKey);
 assert(saved.handled.includes('fuujin-learned'));assert(saved.handled.includes('moon-shell-hermit-cove'));
 assert.equal(saved.handled.filter(x=>x==='fuujin-learned').length,1);assert.deepEqual(saved.innerMooring.berth,berth);
 assert.equal(saved.interior.id,'fuujin-hermit');assert.ok(Math.hypot(saved.interior.x-last.x,saved.interior.z-last.z)<1);
 await page.locator('#opening-resume').tap();await roomReady();
 const restored=await readInner();assert.ok(Math.hypot(restored.x-last.x,restored.z-last.z)<1);
 await roomFrame().locator('#screen').evaluate(e=>{e.tabIndex=0;e.focus();});
 await steer(readInner,{x:149,z:286},7);
 await steer(readInner,{x:149,z:306},1,async()=>!await outer.isVisible());await outer.waitFor({state:'hidden',timeout:60000});
 const arrival=roomExteriorPoint('world','fuujin-hermit');
 await page.waitForFunction(q=>{const d=document.querySelector('#game').dataset;return d.fuujinLearned==='true'&&Math.hypot(+d.x-q.x,+d.z-q.z)<.25&&!d.lakeRoom;},arrival,{timeout:90000});
 assert.deepEqual(errors,[]);
 console.log('PASS natural landing, visible shell pickup, door, actual dialogue, indoor save & restored position, original berth, exterior exit',JSON.stringify({arrival,berth,saved:saved.interior}));
}catch(e){console.error(e,errors,await game.evaluate(e=>({...e.dataset})).catch(()=>null));await snap('failure').catch(()=>{});throw e;}
finally{await ctx.close();await browser.close();}
