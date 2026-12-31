import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {EARTH_WORLD_GATE,EARTH_WORLD_RETURN,EARTH_EXIT,EARTH_WORLD_NORTH,EARTH_WORLD_NORTH_RETURN} from '../game/earth-journey.mjs';
import {EARTH_FIELD_SITE} from '../game/field-settlement.mjs';
const engine=process.env.SHADOW_ENGINE==='webkit'?webkit:chromium,name=engine===webkit?'webkit':'chromium';
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{}),url=process.env.SHADOW_QA_URL??'http://127.0.0.1:8899/game/';
fs.mkdirSync('test-results',{recursive:true});
const errors=[];
async function launch(zone,p){
 const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage();
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 const state=checkpoint(zone,p,1),bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);
 await page.goto(url+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});await page.locator('#game[data-cinema=done][data-zone='+zone+']').waitFor({timeout:120000});
 return {ctx,page};
}
async function cross(page,zone,target){
 const held=new Set(),g=page.locator('#game');let last;
 try{const until=Date.now()+90000;while(Date.now()<until){
  const q=await g.evaluate(e=>({zone:e.dataset.zone,x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw,cinema:e.dataset.cinema,dialogue:e.dataset.dialogue,encounter:e.dataset.encounterState,wind:e.dataset.windStoryFlags}));last=q;if(q.zone===zone)return;
  const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz)||1,yaw=Number.isFinite(q.yaw)?q.yaw:0;
  const side=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d,down=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
  const next=new Set();if(Math.abs(side)>.26)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.26)next.add(down>0?'ArrowDown':'ArrowUp');
  for(const k of held)if(!next.has(k))await page.keyboard.up(k);for(const k of next)await page.keyboard.down(k);held.clear();for(const k of next)held.add(k);await page.waitForTimeout(160);
 }throw Error('did not cross '+zone+' last='+JSON.stringify(last)+' target='+JSON.stringify(target));}finally{for(const k of held)await page.keyboard.up(k);}
}
try{
 const f=EARTH_FIELD_SITE.frame,c=await launch('world',EARTH_WORLD_RETURN);
 await c.page.waitForTimeout(500);await c.page.screenshot({path:'test-results/'+name+'-earth-compact-front.png',timeout:120000});
 await c.page.setViewportSize({width:393,height:852});await c.page.waitForTimeout(500);await c.page.screenshot({path:'test-results/'+name+'-earth-compact-front-portrait.png',timeout:120000});
 await c.page.setViewportSize({width:852,height:393});await c.page.waitForTimeout(1000);await c.page.bringToFront();await cross(c.page,'earth',{x:EARTH_WORLD_GATE.x+f.u*.55,z:EARTH_WORLD_GATE.z+f.v*.55});
 await c.page.locator('#game[data-zone=earth][data-cinema=done]').waitFor({timeout:120000});await c.ctx.close();
 const p=await launch('earth',{x:EARTH_EXIT.x,z:EARTH_EXIT.z+1.3});
 await cross(p.page,'world',{x:EARTH_EXIT.x,z:EARTH_EXIT.z-.55});await p.page.locator('#game[data-zone=world][data-cinema=done]').waitFor({timeout:120000});
 const pos=await p.page.locator('#game').evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
 assert(Math.hypot(pos.x-EARTH_WORLD_NORTH_RETURN.x,pos.z-EARTH_WORLD_NORTH_RETURN.z)<.75,JSON.stringify(pos));
 await p.page.screenshot({path:'test-results/'+name+'-earth-compact-rear.png',timeout:120000});
 await cross(p.page,'earth',{x:EARTH_WORLD_NORTH.x-f.u*.55,z:EARTH_WORLD_NORTH.z-f.v*.55});
 await p.page.locator('#game[data-zone=earth][data-cinema=done]').waitFor({timeout:120000});assert.deepEqual(errors,[]);await p.ctx.close();
 console.log(name,'compact pottery field front entry, restored rear exit/return, portrait/landscape passed');
}finally{await browser.close();}
