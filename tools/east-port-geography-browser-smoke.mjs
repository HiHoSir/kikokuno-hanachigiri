import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {EAST_PORT_GATE, EAST_PORT_HARBOR_GATE as H} from '../game/east-port-layout.mjs';
import {WIND_BRIDGE,VILLAGE_GATES,toContinuousWorld} from '../game/wind-field-model.mjs';
const engine=process.env.SHADOW_ENGINE==='webkit'?webkit:chromium;
const name=engine===webkit?'webkit':'chromium';
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const url=process.env.SHADOW_QA_URL??'http://127.0.0.1:8899/game/';
fs.mkdirSync('test-results',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 const state=checkpoint('east-port',H.inside,2);state.windFlags=31;state.handled.push('wind-tengu');state.innerVesselDock='wind';state.face=[1,0];
 const bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
 await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);
 await page.goto(url+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
 await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
 await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
 const game=page.locator('#game');await page.locator('#game[data-cinema=done][data-zone=east-port]').waitFor({timeout:120000});
 await page.waitForTimeout(600);
 await page.screenshot({path:'test-results/'+name+'-east-port-inland-landscape.png',timeout:120000});
 await page.setViewportSize({width:393,height:852});await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/'+name+'-east-port-inland-portrait.png',timeout:120000});
 await page.setViewportSize({width:852,height:393});await page.waitForTimeout(500);
 async function cross(zone,target){
  const held=new Set();let last=null;
  try{const until=Date.now()+90000;while(Date.now()<until){
    const q=await game.evaluate(e=>({zone:e.dataset.zone,x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw}));last=q;if(q.zone===zone)return;
    const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz)||1,yaw=Number.isFinite(q.yaw)?q.yaw:0;
    const side=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d,down=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
    const next=new Set();if(Math.abs(side)>.26)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.26)next.add(down>0?'ArrowDown':'ArrowUp');
    for(const k of held)if(!next.has(k))await page.keyboard.up(k);
    for(const k of next)if(!held.has(k))await page.keyboard.down(k);
    held.clear();for(const k of next)held.add(k);
    await page.waitForTimeout(160);
   }throw Error('did not cross to '+zone+' last '+JSON.stringify(last)+' target '+JSON.stringify(target));
  }finally{for(const k of held)await page.keyboard.up(k);}
 }
 await cross('world',{x:H.exit.x+.45,z:H.exit.z});
 await page.locator('#game[data-zone=world][data-cinema=done]').waitFor({timeout:120000});await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/'+name+'-east-port-field-road.png',timeout:120000});
 await page.waitForTimeout(400);
 await cross('east-port',toContinuousWorld({x:H.field.x-.45,z:H.field.z}));await page.locator('#game[data-zone=east-port][data-cinema=done]').waitFor({timeout:120000});
 assert.deepEqual(errors,[]);
 console.log(name,'East port actual east gate both ways, inland view vertical/horizontal and separate field road passed');
 await ctx.close();
 // Start in the *west village*, then use real held inputs all the way across.
 // Steering towards a target on the last plank hid a camera-induced heading
 // change in the old regression. No directional corrections are allowed once
 // we enter the bridge, and both village destinations must be reached.
 const c2=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const p2=await c2.newPage();p2.on('pageerror',e=>errors.push(e.message));p2.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 const bridgeState=checkpoint('bridge-village',VILLAGE_GATES.northInside,2);
 bridgeState.windFlags=31;bridgeState.handled.push('wind-tengu');bridgeState.innerVesselDock='wind';
 const bridgeBytes={};assert(writeSuspend({getItem:k=>bridgeBytes[k]??null,setItem:(k,v)=>bridgeBytes[k]=v},bridgeState));
 await c2.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bridgeBytes);
 await p2.goto(url+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
 await p2.locator('#game[data-ready=true]').waitFor({timeout:120000});
 await p2.locator('#opening-resume:not([disabled])').tap({timeout:30000});
 const g2=p2.locator('#game');await p2.locator('#game[data-zone=bridge-village][data-cinema=done]').waitFor({timeout:120000});
 const read=()=>g2.evaluate(e=>({zone:e.dataset.zone,x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw,weight:e.dataset.roadCameraWeight}));
 async function localExit(zone,target){
  const held=new Set();let last;
  try{const until=Date.now()+90000;while(Date.now()<until){
   const q=await read();last=q;if(q.zone===zone)return;
   const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz)||1,yaw=Number.isFinite(q.yaw)?q.yaw:0;
   const side=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d,down=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
   const next=new Set();if(Math.abs(side)>.26)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.26)next.add(down>0?'ArrowDown':'ArrowUp');
   for(const k of held)if(!next.has(k))await p2.keyboard.up(k);
   for(const k of next)await p2.keyboard.down(k);
   held.clear();for(const k of next)held.add(k);
   await p2.waitForTimeout(160);
  }throw Error('local village exit failed '+JSON.stringify(last));}
  finally{for(const k of held)await p2.keyboard.up(k);}
 }
 async function holdAcross(destination,key){
  let last,frames=0;
  try{const until=Date.now()+150000;while(Date.now()<until){
   const q=await read();last=q;if(q.zone===destination){assert(frames>3);return;}
   assert.equal(q.zone,'world',JSON.stringify(q));
   // Camera weight is the actual render frame's bridge/wide blend.
   assert.equal(q.weight,'1.000','never display the broad field on the crossing: '+JSON.stringify(q));
   frames++;
   await p2.keyboard.down(key);await p2.keyboard.down('Shift');
   await p2.waitForTimeout(180);
  }throw Error('held bridge crossing failed '+JSON.stringify(last));}
  finally{await p2.keyboard.up(key);await p2.keyboard.up('Shift');}
 }
 await localExit('world',{x:VILLAGE_GATES.northExit.x,z:VILLAGE_GATES.northExit.z-.45});
 await p2.locator('#game[data-zone=world][data-cinema=done]').waitFor({timeout:120000});
 await holdAcross('east-port','ArrowRight');
 await p2.locator('#game[data-zone=east-port][data-cinema=done]').waitFor({timeout:120000});
 await p2.screenshot({path:'test-results/'+name+'-east-port-direct-bridge-entry.png',timeout:120000});
 await localExit('world',{x:EAST_PORT_GATE.exit.x-.45,z:EAST_PORT_GATE.exit.z});
 await p2.locator('#game[data-zone=world][data-cinema=done]').waitFor({timeout:120000});
 await holdAcross('bridge-village','ArrowLeft');
 await p2.locator('#game[data-zone=bridge-village][data-cinema=done]').waitFor({timeout:120000});
 await p2.screenshot({path:'test-results/'+name+'-west-village-direct-bridge-return.png',timeout:120000});
 assert.deepEqual(errors,[]);await c2.close();
 console.log(name,'held input bridge crossing to east village and west village, no wide field camera');
}finally{await browser.close();}
