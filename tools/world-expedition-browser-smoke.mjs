import {checkWindTeaRoom} from './wind-tea-room-browser.mjs';
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GATES} from '../game/world-atlas-connections.mjs';
import {VILLAGE_RETURN,VILLAGE_GATE} from '../game/overland.mjs';
import {PIER_LOOK} from '../game/lake-voyage.mjs';
import {BROOK_FORD} from '../game/northeast-field.mjs';
import {WIND_BRIDGE,toContinuousWorld} from '../game/wind-field-model.mjs';
import {explorationLens,localExplorationPose,roadsideInputYaw} from '../game/walking-camera.mjs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
const allEngines=[['chromium',chromium],['webkit',webkit]];
const requested=process.env.ATLAS_ENGINE;
if(requested&&!allEngines.some(([name])=>name===requested))throw Error('Unsupported atlas browser '+requested);
const engines=requested?allEngines.filter(([name])=>name===requested):process.env.ATLAS_CHROMIUM_ONLY==='1'?[allEngines[0]]:allEngines;
fs.mkdirSync('test-results',{recursive:true});
for(const [name,engine] of engines){
 const options={viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'};
 let browser=await engine.launch(),ctx=await browser.newContext(options),page=await ctx.newPage();
 const errors=[];const listen=p=>{p.on('crash',()=>{const message=name+' browser page crashed: '+p.url();errors.push(message);console.error(message);});p.on('framenavigated',f=>{if(f===p.mainFrame())console.log(name+' navigation: '+f.url());});p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'){const error=m.text();console.log('console:',error.slice(0,1500));if(/shader error|shader compilation|fragment shader is not compiled|vertex shader is not compiled/i.test(error))errors.push(error);}});};listen(page);
 const loc=page.locator('#expedition'),xy=async()=>loc.evaluate(e=>[Number(e.dataset.x),Number(e.dataset.z)]);
 const waitMode=mode=>page.locator('#expedition[data-travel='+mode+']').waitFor({timeout:90000});
 const jump=async(stage,spot)=>{await page.locator('#debug-btn').click();await page.locator('#stage-select').selectOption(String(stage));await page.locator('#spot-select').selectOption(spot);await page.locator('#jump-btn').click();await waitMode('foot');await page.waitForTimeout(450);};
 try{
  await page.goto(base+'game/world-expedition.html?v=worldAtlas2');await page.locator('#expedition[data-ready=true][data-x]').waitFor({timeout:120000});
  await page.screenshot({path:'test-results/'+name+'-world-expedition-start.png'});
  assert.equal(await loc.getAttribute('data-stage'),'0');assert.equal(await page.locator('#air-btn').isVisible(),false);
  const start=await xy();
  await page.keyboard.down('Shift');await page.keyboard.down('ArrowUp');await page.waitForTimeout(2400);await page.keyboard.up('ArrowUp');await page.keyboard.up('Shift');
  const end=await xy();assert.ok(Math.hypot(end[0]-start[0],end[1]-start[1])>.25,'walk actually moves');
  await page.locator('#map-btn').click();await page.locator('#atlas-panel').waitFor();await page.screenshot({path:'test-results/'+name+'-world-expedition-map.png'});await page.locator('#map-close').click();
  await jump(1,'lake');await page.locator('#travel-btn').click();await waitMode('ferry');await waitMode('foot');await page.waitForTimeout(400);
  assert.ok((await xy())[0]>129,'ferry reaches the other lake bank');
  await page.locator('#debug-btn').click();await page.locator('#ship-test').click();await waitMode('ship');await page.waitForTimeout(450);
  await page.screenshot({path:'test-results/'+name+'-world-expedition-ship.png'});
  const ship=await xy();await page.keyboard.down('ArrowDown');await page.waitForTimeout(1500);await page.keyboard.up('ArrowDown');assert.ok(Math.hypot(...(await xy()).map((x,i)=>x-ship[i]))>.4);
  await page.locator('#debug-btn').click();await page.locator('#bird-test').click();await waitMode('air');await page.waitForTimeout(450);
  await page.screenshot({path:'test-results/'+name+'-world-expedition-bird.png'});
  await page.setViewportSize({width:393,height:852});await page.waitForTimeout(500);await page.screenshot({path:'test-results/'+name+'-world-expedition-portrait.png'});
  // Locked castle cannot be debug-jumped at seven; stage 8 opens access.
  await page.locator('#debug-btn').click();await page.locator('#stage-select').selectOption('7');await page.locator('#spot-select').selectOption('castle');await page.locator('#jump-btn').click();assert.equal(await page.locator('#debug-panel').isVisible(),true);
  await page.locator('#stage-select').selectOption('8');await page.locator('#jump-btn').click();await waitMode('foot');await page.waitForTimeout(500);
  await page.screenshot({path:'test-results/'+name+'-world-expedition-castle.png'});
  assert.deepEqual(errors,[]);
  await page.goto(base+'game/index.html?exploreDebug=1&exploreStart=world&qa=1&v=worldExpedition1');await page.locator('#game[data-ready=true][data-explore-debug=no-encounters]').waitFor({timeout:120000});
  await page.locator('#exploration-debug-hud').waitFor({timeout:60000});
  await page.keyboard.down('Shift');await page.keyboard.down('ArrowUp');await page.waitForTimeout(2500);await page.keyboard.up('ArrowUp');await page.keyboard.up('Shift');
  assert.equal(await page.locator('#game').getAttribute('data-encounter-state'),null);assert.deepEqual(errors,[]);
  // A user who saved on the briefly published replacement terrain must
  // resume on the adopted existing regional field with progress intact.
  const q=GATES['village-enter'].back;
  // This is an independent restart scenario, not a continuation of the
  // prototype flight renderer. Release the previous WebGL context first.
  await ctx.close();await browser.close();
  browser=await engine.launch();ctx=await browser.newContext(options);page=await ctx.newPage();listen(page);
  await page.addInitScript(s=>{if(!localStorage.getItem('atlas-migration-test-seeded')){localStorage.setItem('atlas-migration-test-seeded','1');localStorage.setItem('hanachigiri:story:suspend',JSON.stringify(s));}},{version:1,zone:'world',worldAtlas:1,...q,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,heart:150,money:100});
  await page.goto(base+'game/index.html?qa=1&v=worldPreserve1');
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap({timeout:60000});
  await page.locator('#game[data-zone=world][data-x][data-z]').waitFor({timeout:90000});
  const old=await page.locator('#game').evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
  assert.ok(Math.hypot(old.x-VILLAGE_RETURN.x,old.z-VILLAGE_RETURN.z)<.05,'restored field real village return '+JSON.stringify(old));
  await page.screenshot({path:'test-results/'+name+'-preserved-field.png'});
  // Guide the hero through the gate using real input and its current
  // bearing. Old software-WebKit can integrate diagonal steps unevenly;
  // a fixed held key may miss the actual width of the entrance.
  let held=new Set(),reached=false,lastResume;
  await page.keyboard.down('Shift');
  try{
   const until=Date.now()+90000;
   while(Date.now()<until){
    const q=await page.locator('#game').evaluate(e=>({zone:e.dataset.zone,x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw}));
    lastResume=q;if(q.zone==='lake'){reached=true;break;}
    assert.equal(q.zone,'world');
    const dx=VILLAGE_GATE.x-q.x,dz=VILLAGE_GATE.z-.55-q.z,d=Math.hypot(dx,dz)||1,yaw=Number.isFinite(q.yaw)?q.yaw:-.39;
    const side=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d,down=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
    const next=new Set();if(Math.abs(side)>.30)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.30)next.add(down>0?'ArrowDown':'ArrowUp');
    for(const k of held)if(!next.has(k))await page.keyboard.up(k);
    for(const k of next)if(!held.has(k))await page.keyboard.down(k);
    held=next;await page.waitForTimeout(180);
   }
   assert.ok(reached,name+' migrated save reaches actual lake entrance '+JSON.stringify(lastResume));
  }finally{for(const k of held)await page.keyboard.up(k);await page.keyboard.up('Shift');}
  assert.deepEqual(errors,[]);
  // The existing village and dungeon use real light-space shadows; broad
  // field and wind extension must not acquire this new shadow pass.
  async function localShadow(area){
   await page.waitForFunction(area=>{try{const d=JSON.parse(document.querySelector('#game').dataset.localShadow);return d.area===area&&d.map&&d.matrixValid&&d.casters>0&&d.receivers>0;}catch{return false}},area,{timeout:90000});
   const first=JSON.parse(await page.locator('#game').getAttribute('data-local-shadow'));
   await page.waitForTimeout(500);
   assert.equal(JSON.parse(await page.locator('#game').getAttribute('data-local-shadow')).updates,first.updates,'idle shadow map is cached');
  }
  await localShadow('lake');
  for(const [area,preview] of [['earth','earth-kilns'],['clay','earth-cave-mine']]){
   await page.goto(base+'game/index.html?qa=1&graphics=balanced&preview='+preview+'&v=localCastShadow1');
   await page.locator('#game[data-ready=true][data-zone='+area+']').waitFor({timeout:120000});
   await localShadow(area);
   await page.screenshot({path:'test-results/'+name+'-local-shadow-'+area+'.png'});
  }
  // Virtual GPU memory from the local village/dungeon screenshots must not
  // accumulate in the unrelated wide-field test. Start a fresh browser
  // process with the same settings, retaining the error log and all checks.
  assert.deepEqual(errors,[]);await ctx.close();await browser.close();
  browser=await engine.launch();ctx=await browser.newContext(options);page=await ctx.newPage();listen(page);
  // Walk from the restored original broad field directly into the new region.
  let game=page.locator('#game');
  const freshWindPage=async label=>{
   // Debug jump scenarios use unrelated starting positions, unlike the
   // preceding continuous walk/return. Run them in independent processes.
   // Do not suppress or retry travel crashes.
   assert.deepEqual(errors,[]);
   await ctx.close();await browser.close();
   browser=await engine.launch();ctx=await browser.newContext(options);page=await ctx.newPage();listen(page);
   game=page.locator('#game');
   console.log(name+' fresh independent test: '+label);
  };
  const windStart=async spot=>{
   await page.goto(base+'game/index.html?qa=1&graphics=balanced&exploreDebug=1&exploreStart='+spot+'&v=natureAir1');
   await page.locator('#game[data-ready=true][data-x][data-z]').waitFor({timeout:120000});
   console.log(name+' wind start '+spot,await game.evaluate(e=>({zone:e.dataset.zone,x:e.dataset.x,z:e.dataset.z})));
  };
  async function assertCompass(){
   await page.locator('#field-compass:not([hidden])').waitFor({timeout:30000});
   const sample=await game.evaluate(e=>{
    const c=JSON.parse(e.dataset.fieldCamera),node=e.querySelector('#field-compass'),r=node.getBoundingClientRect();
    const dx=c.focus[0]-c.eye[0],dz=c.focus[2]-c.eye[2];
    return {actual:Number(node.querySelector('[data-compass-dial]').getAttribute('transform').split('(')[1].split(' ')[0]),expected:-Math.atan2(dx,-dz)*180/Math.PI,rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width},w:innerWidth,h:innerHeight,pointer:getComputedStyle(node).pointerEvents};
   });
   assert.ok(Math.abs(sample.actual-sample.expected)<.05,'compass follows the rendered camera '+JSON.stringify(sample));
   assert.ok(sample.rect.width>0&&sample.rect.width<=68&&sample.rect.left>=0&&sample.rect.right<=sample.w&&sample.rect.top>=0&&sample.rect.bottom<=sample.h,'compass is inside viewport');
   assert.equal(sample.pointer,'none');
  }
  await windStart('westwind');await assertCompass();
  assert.equal(await game.getAttribute('data-zone'),'world');
  const loads=await game.getAttribute('data-scene-loads');
  assert.ok(loads,'scene load counter must be present');
  // Move through the former gate and geometry boundary without any reload,
  // scene change, input reset, blackout or reposition. Keep the input held
  // and correct for the existing fixed camera's angle along the same street.
  async function crossStreet(direction,target){
   const right=direction>0?'ArrowRight':'ArrowLeft';
   let correction=null,previous=null,passed=false;
   await page.keyboard.down('Shift');await page.keyboard.down(right);
   try{
    const until=Date.now()+90000;
    while(Date.now()<until){
     const q=await game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,zone:e.dataset.zone,loads:e.dataset.sceneLoads,fade:Number(document.querySelector('#route-fade').style.opacity||0),time:performance.now()}));
     assert.equal(q.zone,'world');assert.equal(q.loads,loads);assert.equal(q.fade,0);
     if(previous)assert.ok(Math.hypot(q.x-previous.x,q.z-previous.z)<Math.max(4,(q.time-previous.time)*.009+1),'no coordinate jump');
     previous=q;
     if((q.x-target)*direction>=0){passed=true;break;}
     const next=q.z> -9.6?'ArrowUp':q.z< -10.4?'ArrowDown':null;
     if(next!==correction){if(correction)await page.keyboard.up(correction);if(next)await page.keyboard.down(next);correction=next;}
     await page.waitForTimeout(200);
    }
    assert.ok(passed,name+' walked through the seam '+JSON.stringify(previous));
   }finally{if(correction)await page.keyboard.up(correction);await page.keyboard.up(right);await page.keyboard.up('Shift');}
  }
  await crossStreet(1,68);
  assert.equal(await game.getAttribute('data-local-shadow'),'off');
  await page.screenshot({path:'test-results/'+name+'-wind-entry.png'});
  await crossStreet(-1,60);
  assert.equal(await game.getAttribute('data-scene-loads'),loads);
  await page.screenshot({path:'test-results/'+name+'-wind-return.png'});
  await page.setViewportSize({width:852,height:393});
  // Existing players already saved on the intermediate map still have exits.
  await freshWindPage('legacy save exit');
  await windStart('earthland');assert.equal(await game.getAttribute('data-zone'),'earthland');
  await page.keyboard.down('Shift');await page.keyboard.down('ArrowUp');
  try{await page.locator('#game[data-zone=world]').waitFor({timeout:90000});}
  finally{await page.keyboard.up('ArrowUp');await page.keyboard.up('Shift');}
  await freshWindPage('actual bridge crossing');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await windStart('windbridge');
  await page.waitForFunction(()=>+document.querySelector('#game').dataset.windDrawn>3,{},{timeout:90000});
  // Follow the actual bridge using keyboard steering. WebKit's software
  // renderer can sample diagonal movement unevenly, so correct lateral drift
  // from the hero's measured position without moving the hero programmatically.
  const a=toContinuousWorld(WIND_BRIDGE.a),b=toContinuousWorld(WIND_BRIDGE.b),dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
  const startBridge=Date.now();let heldKeys=new Set(),lastBridge=null,lastLog=0;
  await page.keyboard.down('Shift');
  try{
   while(Date.now()-startBridge<180000){
    const {x,z}=await game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
    const along=((x-a.x)*dx+(z-a.z)*dz)/L,side=((z-a.z)*dx-(x-a.x)*dz)/L;lastBridge={x,z,along,side};if(Date.now()-lastLog>5000){console.log(name+' bridge progress',lastBridge);lastLog=Date.now();}
    if(along>=L-2.4&&Math.abs(side)<2.4)break;
    // Steering uses the shared real camera input transform; the approved
    // side-on bridge angle turns forward traversal into screen-right.
    const yaw=roadsideInputYaw({x,z},'world'),correction=Math.max(-.9,Math.min(.9,-side*1.5));
    const vx=dx/L-dz/L*correction,vz=dz/L+dx/L*correction;
    const sx=vx*Math.cos(yaw)+vz*Math.sin(yaw),sz=-vx*Math.sin(yaw)+vz*Math.cos(yaw);
    const heading=Math.round(Math.atan2(sz,sx)/(Math.PI/4))*Math.PI/4;
    const next=new Set();if(Math.cos(heading)>.3)next.add('ArrowRight');if(Math.cos(heading)<-.3)next.add('ArrowLeft');
    if(Math.sin(heading)>.3)next.add('ArrowDown');if(Math.sin(heading)<-.3)next.add('ArrowUp');
    for(const key of heldKeys)if(!next.has(key))await page.keyboard.up(key);
    for(const key of next)if(!heldKeys.has(key))await page.keyboard.down(key);
    heldKeys=next;
    await page.waitForTimeout(250);
   }
   assert.ok(lastBridge&&lastBridge.along>=L-2.4&&Math.abs(lastBridge.side)<2.4,name+' actual bridge progress '+JSON.stringify(lastBridge));
  }catch(e){
   console.error(name+' bridge failure',JSON.stringify({lastBridge,url:page.url(),pageClosed:page.isClosed(),browserConnected:browser.isConnected(),error:String(e)}));
   await page.screenshot({path:'test-results/'+name+'-wind-bridge-timeout.png',timeout:5000}).catch(e=>console.error(name+' screenshot failed: '+String(e)));
   throw e;
  }
  finally{for(const key of heldKeys)await page.keyboard.up(key);await page.keyboard.up('Shift');}
  await page.screenshot({path:'test-results/'+name+'-wind-bridge.png'});
  // Actual game-camera captures at distinct simulated phases. Reduced-motion
  // earlier traversal captures are deliberately static, not animation proof.
  async function movingShoreScreens(label){
   assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),false);
   let previous=await game.evaluate(e=>({t:+e.dataset.windSwayTime,draw:+e.dataset.windDrawn}));
   for(let phase=1;phase<=4;phase++){
    await page.waitForFunction(p=>{const d=document.querySelector('#game').dataset;return +d.windSwayTime>=p.t+.76&&+d.windDrawn>p.draw;},previous,{timeout:60000});
    previous=await game.evaluate(e=>({t:+e.dataset.windSwayTime,draw:+e.dataset.windDrawn}));
    console.log(name+' moving shore '+label+' '+phase,previous);
    await page.screenshot({path:'test-results/'+name+'-'+label+'-'+phase+'.png'});
   }
  }
  await movingShoreScreens('wind-bridge-swash');
  await freshWindPage('island orientation');
  await windStart('windisland');
  await page.waitForFunction(()=>+document.querySelector('#game').dataset.windDrawn>3,{},{timeout:90000});
  await page.screenshot({path:'test-results/'+name+'-wind-island-wide.png'});
  await page.setViewportSize({width:393,height:852});
  await page.waitForTimeout(800);await assertCompass();await page.screenshot({path:'test-results/'+name+'-wind-island-portrait.png'});
  await page.locator('#hero-status-button:not([disabled])').tap();
  await page.locator('#hero-status-panel[open]').waitFor({timeout:30000});
  await page.locator('#field-compass').waitFor({state:'hidden',timeout:30000});
  await page.locator('[data-menu-close]').tap();await assertCompass();
  assert.equal(await game.getAttribute('data-zone'),'world');
  assert.deepEqual(errors,[]);
  async function assertLocalRoadView(){
   await page.locator('#game[data-road-camera-weight="1.000"][data-yaw="0.430"]').waitFor({timeout:90000});
   const sample=await game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,y:+e.dataset.footY,camera:JSON.parse(e.dataset.fieldCamera)}));
   const expected=localExplorationPose(sample,()=>sample.y,sample.camera.aspect);
   assert.ok(Math.abs(sample.camera.fov-explorationLens(sample.camera.aspect))<.01);
   assert.ok(Math.hypot(...sample.camera.eye.map((v,i)=>v-expected.eye[i]))<.20,'view must be the actual shared village camera');
   await assertCompass();
  }
  // Optional roadside sites are independently loaded at their actual
  // approach positions, using the production action and dialogue surfaces.
  await freshWindPage('roadside guardian');await windStart('winddosojin');
  await page.locator('#game[data-at="wind-dosojin-tea"]').waitFor({timeout:90000});
  await page.screenshot({path:'test-results/'+name+'-wind-dosojin.png'});
  await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor();
  await page.locator('#field-compass').waitFor({state:'hidden',timeout:30000});
  const textWithoutRuby=()=>page.locator('#line').evaluate(e=>{const n=e.cloneNode(true);n.querySelectorAll('rt,rp').forEach(r=>r.remove());return n.textContent;});
  assert.match(await textWithoutRuby(),/道祖神/);
  await page.locator('#line').tap();assert.match(await textWithoutRuby(),/峠の茶屋/);
  await page.locator('#line').tap();await page.locator('#story').waitFor({state:'hidden'});
  await freshWindPage('cape treasure');await page.emulateMedia({reducedMotion:'no-preference'});await windStart('windcape');
  await page.locator('#game[data-at="wind-cape-chest"]').waitFor({timeout:90000});await assertLocalRoadView();
  await page.screenshot({path:'test-results/'+name+'-wind-cape-stops.png'});
  await movingShoreScreens('wind-cape-spray');
  const capeLoads=await game.getAttribute('data-scene-loads');
  await page.keyboard.press('e');await page.locator('#game[data-road-chest=true]').waitFor({timeout:50000});
  assert.equal(await game.getAttribute('data-scene-loads'),capeLoads);
  await page.locator('#line').tap();await page.locator('#story').waitFor({state:'hidden'});
  await page.waitForTimeout(220);
  await page.keyboard.press('e');await page.locator('#story').waitFor();
  assert.match(await page.locator('#line').evaluate(e=>{const n=e.cloneNode(true);n.querySelectorAll('rt,rp').forEach(r=>r.remove());return n.textContent;}),/空っぽ/);
  await page.locator('#line').tap();
  await freshWindPage('roadside tea purchase');await page.emulateMedia({reducedMotion:'no-preference'});await windStart('windtea');
  await page.locator('#game[data-at="wind-tea-host"][data-road-wallet="100"]').waitFor({timeout:90000});
  await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.roadResidents)>=2,{},{timeout:90000});await assertLocalRoadView();
  assert.equal(await game.getAttribute('data-wind-safe'),'true');
  const windClock=Number(await game.getAttribute('data-wind-sway-time'));await page.waitForFunction(t=>Number(document.querySelector('#game').dataset.windSwayTime)>t+.25,windClock,{timeout:30000});
  // Both lightweight ambient batches actually update near the roadside,
  // without a new render loop or any movement/scene changes.
  await page.waitForFunction(()=>{const e=document.querySelector('#game'),v=JSON.parse(e.dataset.windAir||'{}');return v.dust>0&&v.leaves>0&&v.dust<=14&&v.leaves<=16;},{},{timeout:30000});
  await page.screenshot({path:'test-results/'+name+'-wind-teahouse-wide.png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>{const e=document.querySelector('#game'),v=JSON.parse(e.dataset.windAir||'{}');return v.dust===0&&v.leaves===0;},{},{timeout:30000});
  await page.emulateMedia({reducedMotion:'no-preference'});
  const teaLoads=await game.getAttribute('data-scene-loads');
  // Actual field dialogue advances on text-panel taps; #next is intentionally hidden.
  const openTea=async()=>{
   await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor();
   await page.locator('#line').tap();await page.locator('#wind-tea-options:not([hidden])').waitFor();
  };
  const facing=()=>page.waitForFunction(()=>{const e=document.querySelector('#game'),p=JSON.parse(e.dataset.roadFacing||'{}'),h=p['wind-tea-host'],v=p['wind-traveler'];if(!h||!v)return false;const d=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));return d(h.yaw,Math.atan2(+e.dataset.visualX-h.x,+e.dataset.visualZ-h.z))<.12&&d(v.yaw,v.home)<.05;},{},{timeout:30000});
  await openTea();await facing();
  await page.locator('[data-wind-tea=cancel]').tap();await page.locator('#story').waitFor({state:'hidden'});
  assert.equal(await game.getAttribute('data-road-wallet'),'100');
  await page.waitForFunction(()=>{const p=JSON.parse(document.querySelector('#game').dataset.roadFacing||'{}')['wind-tea-host'];return p&&Math.abs(Math.atan2(Math.sin(p.yaw-p.home),Math.cos(p.yaw-p.home)))<.05;},{},{timeout:30000});
  await page.waitForTimeout(220);await openTea();
  await page.locator('[data-wind-tea=rest]').tap();
  await page.locator('#game[data-road-wallet="94"][data-road-hp="45"][data-road-mp="11"]').waitFor({timeout:50000});await facing();
  await page.locator('#line').tap();await page.waitForTimeout(220);
  await page.setViewportSize({width:393,height:852});
  await page.waitForTimeout(600);await assertLocalRoadView();
  await openTea();
  await page.screenshot({path:'test-results/'+name+'-wind-teahouse-portrait-menu.png'});
  await page.locator('[data-wind-tea=dumpling]').tap();
  await page.locator('#game[data-road-wallet="78"][data-road-dumpling="1"]').waitFor({timeout:50000});
  assert.equal(await game.getAttribute('data-scene-loads'),teaLoads);
  await page.locator('#line').tap();
  // Leave the tea forecourt and come back by actual keyboard movement.
  // Correct steering to the current camera bearing; gameplay coordinates never jump.
  let intermediate=false;
  const drive=async(target)=>{
   let held=new Set(),last=null;
   const until=Date.now()+85000;
   try{
    while(Date.now()<until){
     const q=await game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw,w:+e.dataset.roadCameraWeight,zone:e.dataset.zone,loads:e.dataset.sceneLoads,fade:Number(document.querySelector('#route-fade').style.opacity||0)}));
     assert.equal(q.zone,'world');assert.equal(q.loads,teaLoads);assert.equal(q.fade,0);
     if(q.w>.04&&q.w<.96)intermediate=true;
     const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);last=q;if(d<.70)return;
     const side=(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))/d,down=(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw))/d;
     const next=new Set();if(Math.abs(side)>.32)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.32)next.add(down>0?'ArrowDown':'ArrowUp');
     for(const k of held)if(!next.has(k))await page.keyboard.up(k);
     for(const k of next)if(!held.has(k))await page.keyboard.down(k);
     held=next;await page.waitForTimeout(180);
    }
    assert.fail('roadside steering did not reach '+JSON.stringify({target,last}));
   }finally{for(const k of held)await page.keyboard.up(k);}
  };
  await page.waitForTimeout(220);
  const yard=toContinuousWorld({x:190.5,z:139.2}),junction=toContinuousWorld({x:184.8,z:138}),road=toContinuousWorld({x:184.2,z:146});
  await drive(junction);await drive(road);
  await page.locator('#game[data-road-camera-weight="0.000"][data-yaw="-0.390"]').waitFor({timeout:35000});await assertCompass();
  assert.equal(JSON.parse(await game.getAttribute('data-field-camera')).fov,72);assert.ok(intermediate,'camera must blend, not cut');
  await drive(junction);await drive(yard);await page.waitForTimeout(800);await assertLocalRoadView();
  await checkWindTeaRoom(page,name,game);
  await freshWindPage('bridge monument');await windStart('windmonument');
  await page.locator('#game[data-at="wind-bridge-monument"]').waitFor({timeout:90000});await assertLocalRoadView();
  await page.screenshot({path:'test-results/'+name+'-wind-monument.png'});
  await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor();
  assert.match(await page.locator('#line').evaluate(e=>{const n=e.cloneNode(true);n.querySelectorAll('rt,rp').forEach(r=>r.remove());return n.textContent;}),/石碑/);
  await page.locator('#line').tap();
  assert.deepEqual(errors,[]);
  await freshWindPage('bridge village actual armory entrance');
  await windStart('bridgevillage&roomDoor=bridge-gear-shop');
  await page.waitForFunction(()=>+document.querySelector('#game').dataset.windDrawn>3,{},{timeout:90000});
  await assertLocalRoadView();
  await page.waitForFunction(()=>+document.querySelector('#game').dataset.roadResidents>=3,{},{timeout:90000});
  assert.equal(await game.getAttribute('data-wind-safe'),'true');
  await page.screenshot({path:'test-results/'+name+'-bridge-village.png'});
  await page.keyboard.down('ArrowUp');
  try{await page.locator('#game[data-lake-room="bridge-gear-shop"]').waitFor({timeout:30000});}
  finally{await page.keyboard.up('ArrowUp');}
  await page.locator('.lake-room[data-transition=ready]').waitFor({timeout:90000});
  await page.frameLocator('.lake-room__frame').locator('#view[data-ready=true]').waitFor({timeout:90000});
  assert.equal(await page.locator('.lake-room__frame').evaluate(f=>f.lakeRoomBridge.instanceId),'bridge-gear-shop');
  await page.waitForTimeout(800);
  await page.screenshot({path:'test-results/'+name+'-bridge-village-armory.png'});
  assert.deepEqual(errors,[]);
  // Inspect the actual render of the shared water family, not a special
  // isolated shader demo. Each scene uses a real checkpoint or an existing
  // story preview, the production camera, and the same mobile graphics.
  const waterCases=[
   {name:'lake-low',zone:'lake',point:PIER_LOOK,resolved:false},
   {name:'lake-restored',zone:'lake',point:PIER_LOOK,resolved:true,portrait:true},
   {name:'sawane-paddy',zone:'valley',point:{x:-4,z:9}},
   {name:'sawane-stream',zone:'valley',point:{x:9.3,z:-3}},
   {name:'foothill-brook',zone:'field',point:{x:BROOK_FORD.x-1.05,z:BROOK_FORD.z}},
   {name:'shrine-shallows',zone:'tenyo',preview:'tenyo'},
   {name:'cave-spring',zone:'clay',preview:'earth-cave-spring'}
  ];
  for(const waterCase of waterCases){
   await freshWindPage('water surface '+waterCase.name);
   await page.emulateMedia({reducedMotion:'no-preference'});
   if(!waterCase.preview)await page.addInitScript(slot=>localStorage.setItem('hanachigiri:story:suspend',JSON.stringify(slot)),{
    version:1,zone:waterCase.zone,...waterCase.point,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,
    mizuchiSeen:waterCase.resolved??false,mizuchiResolved:waterCase.resolved??false,handled:waterCase.resolved?['mizuchi-boss']:[],heart:150,money:100
   });
   await page.goto(base+'game/index.html?qa=1&graphics=balanced&v=waterPresence2'+(waterCase.preview?'&preview='+waterCase.preview:''));
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   if(!waterCase.preview)await page.locator('#opening-resume:not([disabled])').tap({timeout:60000});
   await page.locator('#game[data-zone='+waterCase.zone+'][data-x][data-z]').waitFor({timeout:90000});
   await page.waitForTimeout(900);
   console.log(name+' water surface '+waterCase.name,await game.evaluate(e=>({zone:e.dataset.zone,x:e.dataset.x,z:e.dataset.z,restored:e.dataset.mizuchiResolved})));
   await page.screenshot({path:'test-results/'+name+'-water-'+waterCase.name+'.png'});
   if(waterCase.portrait){await page.setViewportSize({width:393,height:852});await page.waitForTimeout(600);await page.screenshot({path:'test-results/'+name+'-water-'+waterCase.name+'-portrait.png'});}
   assert.deepEqual(errors,[]);
  }
  console.log(name+' world atlas walking, ferry, ship, air, unlock, orientation, exploration debug and water surfaces OK');
 }finally{await ctx.close();await browser.close();}
}

