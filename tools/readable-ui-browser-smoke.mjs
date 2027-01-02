import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
const mobile={viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'};
// Real runtime measurements from 504ef9b, same kawahime debug encounter,
 // same screen dimensions and reduced motion. A matching rectangle alone is not enough.
const originalCamera={
 landscape:{eye:[-10.61,2.4715338620725413,4.8],focus:[-13.329972533060758,2.081533862072541,3.0490147289611356],fov:35},
 portrait:{eye:[-10.92,2.4715338620725413,4.8],focus:[-13.5,2.0515338620725414,3.4],fov:39}
};
async function battlePresentation(page,w,h){
 const expected=originalCamera[w>h?'landscape':'portrait'];
 await page.waitForFunction(({w,h,expected})=>{
  const g=document.querySelector('#game'),v=document.querySelector('#view'),c=JSON.parse(g.dataset.battleCamera||'null');
  // Wait for both resize and the old eased camera to settle after rotating.
  return v.clientWidth===w&&v.clientHeight===h&&g.dataset.battleShot==='command'&&c&&Math.abs(c.aspect-w/h)<.000001&&c.fov===expected.fov&&['eye','focus'].every(k=>c[k].every((x,i)=>Math.abs(x-expected[k][i])<.003));
 },{w,h,expected},{timeout:90000});
 const r=await page.evaluate(()=>{
  const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};
  const g=document.querySelector('#game'),panel=document.querySelector('#dusk-skirmish');
  return {world:rect(document.querySelector('#view')),hud:rect(panel),layout:g.dataset.battleLayout,shot:g.dataset.battleShot,camera:JSON.parse(g.dataset.battleCamera),placement:panel.getAttribute('data-placement'),name:document.querySelector('#skirmish-name').innerText};
 });
 assert.deepEqual(r.world,{x:0,y:0,w,h});
 assert.equal(r.shot,'command');
 assert.ok(Math.abs(r.camera.aspect-w/h)<.000001);
 assert.equal(r.camera.fov,expected.fov);
 for(const k of ['eye','focus'])assert.ok(r.camera[k].every((x,i)=>Math.abs(x-expected[k][i])<.003));
 assert.equal(r.placement,null,'battle HUD must never track actors');
 assert.match(r.name,/緋月|緋.*月/);
 if(w>h){assert.ok(Math.abs(w-r.hud.x-r.hud.w-12)<1);assert.ok(Math.abs(h-r.hud.y-r.hud.h-8)<1);}
 else{assert.ok(Math.abs(r.hud.x+r.hud.w/2-w/2)<1);assert.ok(Math.abs(h-r.hud.y-r.hud.h-12)<1);}
 assert.ok(r.hud.w>100&&r.hud.h>100);
 return r;
}
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 const context=await browser.newContext(mobile),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+'game/index.html?debug=1&enemy=kawahime&rank=5&roll=hit&qa=1&graphics=balanced');
  await page.locator('#debug-launch-button').waitFor({timeout:90000});
  await page.locator('#debug-launch-button').click();
  await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:90000});
  const priorLandscape=await battlePresentation(page,852,393);
  assert.equal(priorLandscape.layout,'left');
  console.log(name+" battle landscape original camera:",priorLandscape);
  assert.doesNotMatch(await page.locator('#debug-live').innerText(),/川姫/);
  assert.equal(await page.locator('#debug-live-detail').isVisible(),false);
  await page.locator('#debug-hud summary').click();
  assert.match(await page.locator('#debug-live-detail').innerText(),/川姫/);
  await page.locator('#debug-hud summary').click();
  const commandBoxes=await page.locator('#skirmish-commands button:not([hidden])').evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,h:e.getBoundingClientRect().height})));
  assert.equal(commandBoxes.length,5);
  assert.ok(commandBoxes.every(b=>b.h>=44));
  await page.locator('[data-move=items]').click();
  await page.locator('[data-move=back]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-battle-hud-landscape.png'});
  await page.setViewportSize({width:393,height:852});
  const priorPortrait=await battlePresentation(page,393,852);
  assert.equal(priorPortrait.layout,'bottom');
  console.log(name+" battle portrait original camera:",priorPortrait);
  await page.locator('[data-move=back]').click();
  await page.locator('[data-move=attack]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-battle-hud-portrait.png'});
  // The animation changes the camera and actor positions, but not the HUD anchor.
  await page.setViewportSize({width:852,height:393});
  await battlePresentation(page,852,393);
  await page.evaluate(()=>{
   window.hudSamples=[];window.sampleHud=true;
   const record=()=>{if(!window.sampleHud)return;const p=document.querySelector('#dusk-skirmish'),g=document.querySelector('#game'),r=p.getBoundingClientRect();if(!p.hidden)window.hudSamples.push({right:g.clientWidth-r.right,bottom:g.clientHeight-r.bottom,mode:g.dataset.encounterState,placement:p.getAttribute('data-placement'),name:document.querySelector('#skirmish-name').textContent});requestAnimationFrame(record);};
   record();
  });
  await page.locator('[data-move=attack]').click();
  await page.waitForFunction(()=>document.querySelector('#game').dataset.encounterState!=='ready',{},{timeout:90000});
  await page.waitForFunction(()=>['ready','win','lose'].includes(document.querySelector('#game').dataset.encounterState),{},{timeout:90000});
  const hudSamples=await page.evaluate(()=>{window.sampleHud=false;return window.hudSamples;});
  assert.ok(hudSamples.some(s=>s.mode==='attack'),'must sample the attack cut');
  assert.ok(hudSamples.length>3&&hudSamples.every(s=>Math.abs(s.right-12)<1&&Math.abs(s.bottom-8)<1&&s.placement===null&&!s.name.includes('川姫')),'HUD moved or exposed a permanent enemy name during battle');
  console.log(name+' fixed HUD samples:',hudSamples.length);
  // Battle sampling ended in landscape; exploration tests start in portrait.
  await page.setViewportSize({width:393,height:852});
  await page.goto(base+'game/index.html?preview=earth-story&qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:90000});
  const dock=async(pad,menu,action,portrait)=>{
   const [p,m]=await Promise.all([pad.boundingBox(),menu.boundingBox()]);
   assert.equal(await action.count(),0);
   assert.ok(m&&m.height>=44&&m.height<=48&&m.width>=44&&m.width<=48);
   assert.equal(await menu.getAttribute('aria-label'),'メニュー');
   if(portrait){assert.equal(p,null);assert.ok(Math.abs((m.x+m.width/2)-393/2)<5);}
   else{assert.ok(p&&p.x+p.width<250&&m.x>400);}
  };
  const tapScene=async canvas=>{
   const pos=await canvas.evaluate(e=>{
    const b=e.getBoundingClientRect();
    for(const [x,y] of [[.75,.22],[.45,.22],[.85,.62],[.2,.25],[.5,.5]]){
     if(document.elementFromPoint(b.left+b.width*x,b.top+b.height*y)===e)return {x:b.width*x,y:b.height*y};
    }
    throw Error('No uncovered canvas');
   });
   await canvas.tap({position:pos,timeout:90000});
  };
  await dock(page.locator('#pad'),page.locator('#hero-status-button'),page.locator('#action'),true);
  // A real pointer drag well away from the former fixed pad moves the hero.
  const worldBefore=await page.locator('#game').evaluate(e=>[Number(e.dataset.x),Number(e.dataset.z)]);
  await page.mouse.move(75,210);await page.mouse.down();await page.mouse.move(75,242,{steps:4});
  await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.swipeStrength)>.5);
  await page.waitForFunction(([x,z])=>{const e=document.querySelector('#game');return Math.hypot(Number(e.dataset.x)-x,Number(e.dataset.z)-z)>.04;},worldBefore,{timeout:15000});
  await page.setViewportSize({width:852,height:393});
  await page.waitForFunction(()=>document.querySelector('#game').dataset.swipeStrength==='0');
  await page.mouse.up();assert.equal(await page.locator('#story').isVisible(),false);await dock(page.locator('#pad'),page.locator('#hero-status-button'),page.locator('#action'),false);
  await page.setViewportSize({width:393,height:852});
  // Return to the same authored conversation approach for subsequent assertions.
  await page.goto(base+'game/index.html?preview=earth-story&qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:90000});

  await page.locator('#hero-status-button').tap();
  const panel=page.locator('#hero-status-panel');
  await panel.locator('[data-field-command=items]').tap();
  const selected=panel.locator('[data-item-id=dumpling]');
  assert.match(await selected.innerText(),/×2/);
  await panel.locator('[data-inventory-transfer]').tap();
  await panel.locator('[data-inventory-destination=bag]').tap();
  assert.match(await selected.innerText(),/×1/);
  await panel.locator('[data-inventory-tab=bag]').tap();
  assert.match(await selected.innerText(),/×1/);
  assert.equal(await panel.locator('[data-inventory-use]').isDisabled(),true);
  await page.screenshot({path:'test-results/'+name+'-thumb-inventory-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await panel.locator('[data-inventory-tab=bag]').waitFor();
  await panel.locator('[data-inventory-transfer]').tap();
  await panel.locator('[data-inventory-destination=hizuki]').tap();
  assert.equal(await selected.count(),0);
  await panel.locator('[data-inventory-tab=hizuki]').tap();
  assert.match(await selected.innerText(),/×2/);
  await page.screenshot({path:'test-results/'+name+'-thumb-inventory-landscape.png'});
  await panel.locator('[data-menu-close]').tap();
  await panel.locator('[data-field-command=equipment]').tap();
  await panel.locator('[data-equip-slot=charm]').tap();
  assert.equal(await panel.locator('[data-equip-confirm]').isDisabled(),true);
  assert.ok(await panel.locator('.classic-stat').count()>=3);
  await page.screenshot({path:'test-results/'+name+'-equipment-landscape.png'});
  await page.setViewportSize({width:393,height:852});
  await panel.locator('[data-equip-slot=charm][aria-pressed=true]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-equipment-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await panel.locator('[data-menu-close]').tap();
  await panel.locator('[data-menu-close]').tap();
  await panel.locator('[data-menu-close]').tap();
  await panel.waitFor({state:'hidden'});
  await dock(page.locator('#pad'),page.locator('#hero-status-button'),page.locator('#action'),false);
  await page.setViewportSize({width:393,height:852});
  await tapScene(page.locator('#view'));
  await page.locator('#story:not([hidden])').waitFor();
  await page.setViewportSize({width:852,height:393});
  await page.locator('#story[data-placement]').waitFor();
  await page.waitForFunction(()=>document.querySelector('#story').dataset.subjectOverlap==='0',{},{timeout:15000});
  await page.locator('#line').tap();
  for(let i=0;i<2;i++)await tapScene(page.locator('#view'));
  await page.locator('#story-hint').filter({hasText:'閉'}).waitFor();
  await tapScene(page.locator('#view'));
  await page.locator('#story').waitFor({state:'hidden'});
  // Use the real hosted room factory at the authored NPC approach rather than
  // navigating a long pathway with timing dependent movement.
  await page.route('**/ui-room-harness.html?qa=1',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main id="host"></main>'}));
  await page.goto(base+'ui-room-harness.html?qa=1');
  await page.evaluate(async()=>{
   const {createLakeRooms}=await import('./game/lake-rooms.mjs');
   const {roomResidents}=await import('./game/runtime/lake-interior-3d/residents.mjs');
   const [npc]=roomResidents('home'),{x,z}=npc.approach;
   window.roomMenuRequests=0;const rooms=createLakeRooms(document.querySelector('#host'),{onClose(){},openMenu:()=>{window.roomMenuRequests++;return false;}});
   rooms.open('home',{interior:{id:'home',x,z,heading:Math.atan2(npc.x-x,npc.z-z)}});
  });
  const iframe=page.locator('iframe.lake-room__frame');
  assert.match(await iframe.getAttribute('src'),/[?&]qa=1(?:&|$)/,'parent harness must enable the real room QA probe');
  const room=page.frameLocator('iframe.lake-room__frame');
  await room.locator('#view[data-ready=true]').waitFor({timeout:90000});
  await room.locator('#room-menu').tap({timeout:90000});
  await page.waitForFunction(()=>window.roomMenuRequests===1);
  await dock(room.locator('#pad'),room.locator('#room-menu'),room.locator('#action'),false);
  await tapScene(room.locator('#screen'));
  await room.locator('#speech:not([hidden])').waitFor();
  await room.locator('#speech[data-subject-overlap]').waitFor({timeout:15000});
  await page.screenshot({path:'test-results/'+name+'-room-dialogue-placement.png'});
  console.log(name+' hosted room placement:',await room.locator('#speech').evaluate(e=>({placement:e.dataset.placement,overlap:e.dataset.subjectOverlap,rect:e.getBoundingClientRect().toJSON()})));
  await room.locator('#speech[data-subject-overlap="0"]').waitFor({timeout:15000});
  const before=await room.locator('#view').evaluate(e=>[e.dataset.x,e.dataset.z]);
  await page.waitForTimeout(4500);
  assert.equal(await room.locator('#speech').isVisible(),true,'room speech must not disappear on a timer');
  assert.deepEqual(await room.locator('#view').evaluate(e=>[e.dataset.x,e.dataset.z]),before);
  await page.screenshot({path:'test-results/'+name+'-room-dialogue.png'});
  await page.setViewportSize({width:393,height:852});
  await room.locator('#speech[data-placement="top"],#speech[data-placement="bottom"]').waitFor();
  await room.locator('#speech[data-subject-overlap="0"]').waitFor({timeout:15000});
  await page.screenshot({path:'test-results/'+name+'-room-dialogue-portrait.png'});
  await tapScene(room.locator('#screen'));
  await room.locator('#speech').waitFor({state:'hidden'});
  assert.equal(await room.locator('#pad').isVisible(),false);
  const canvas=await room.locator('#screen').boundingBox();
  assert.ok(canvas);
  const x=canvas.x+canvas.width*.22,y=canvas.y+canvas.height*.32;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+30,y,{steps:4});
  await room.locator('#view[data-swipe-strength]').waitFor();
  assert.ok(Number(await room.locator('#view').getAttribute('data-swipe-strength'))>.5);
  await page.mouse.up();
  await room.locator('#view[data-swipe-strength="0"]').waitFor();
  assert.equal(await room.locator('#view').getAttribute('data-tap'),'false','a swipe must not trigger room tap-to-walk');
  assert.equal(await room.locator('#speech').isVisible(),false,'a swipe must not trigger speech');
  await page.setViewportSize({width:852,height:393});
  await room.locator('#pad').waitFor();
  assert.deepEqual(errors,[]);
  console.log(name+' readable UI: full-screen original battle camera, rotate, outdoor pages, hosted room canvas-tap close');
 }finally{await context.close();await browser.close();}
}

