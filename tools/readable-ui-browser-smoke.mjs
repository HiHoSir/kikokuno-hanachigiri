import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
const mobile={viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'};
async function noOverlap(page){
 const r=await page.evaluate(()=>{
  const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height}};
  return {world:rect(document.querySelector('#view')),hud:rect(document.querySelector('#dusk-skirmish')),layout:document.querySelector('#game').dataset.battleLayout};
 });
 assert.ok(r.world.w>100&&r.world.h>100&&r.hud.w>100&&r.hud.h>100);
 assert.ok(r.layout==='left'?r.hud.r<=r.world.x+1:r.world.b<=r.hud.y+1,JSON.stringify(r));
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
  assert.equal((await noOverlap(page)).layout,'bottom');
  const commandBoxes=await page.locator('#skirmish-commands button:not([hidden])').evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,h:e.getBoundingClientRect().height})));
  assert.equal(commandBoxes.length,5);
  assert.ok(commandBoxes.every(b=>b.h>=44&&Math.abs(b.y-commandBoxes[0].y)<2));
  await page.locator('[data-move=items]').click();
  await page.locator('[data-move=back]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-battle-hud-landscape.png'});
  await page.setViewportSize({width:393,height:852});
  await page.waitForFunction(()=>document.querySelector('#view').clientWidth<450);
  assert.equal((await noOverlap(page)).layout,'bottom');
  await page.locator('[data-move=back]').click();
  await page.locator('[data-move=attack]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-battle-hud-portrait.png'});
  await page.goto(base+'game/index.html?preview=earth-story&qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:90000});
  const dock=async(pad,menu,action,portrait)=>{
   const [p,m,a]=await Promise.all([pad.boundingBox(),menu.boundingBox(),action.boundingBox()]);
   assert.ok(p&&m&&a&&m.height>=44&&a.height>=44&&m.width>=44&&a.width>=44);
   assert.ok(m.x+m.width<=a.x+1);
   if(portrait){assert.ok(Math.abs(p.x+p.width/2-393/2)<3);assert.ok(p.y+p.height<=m.y+1);}
   else{assert.ok(p.x+p.width<250&&m.x>400);}
  };
  await dock(page.locator('#pad'),page.locator('#hero-status-button'),page.locator('#action'),true);
  await page.locator('#hero-status-button').tap();
  const panel=page.locator('#hero-status-panel');
  await panel.locator('[data-field-command=items]').tap();
  const selected=panel.locator('[data-item-id=dumpling]');
  assert.match(await selected.innerText(),/×2/);
  await panel.locator('[data-inventory-transfer]').tap();
  assert.match(await selected.innerText(),/×1/);
  await panel.locator('[data-inventory-tab=bag]').tap();
  assert.match(await selected.innerText(),/×1/);
  assert.equal(await panel.locator('[data-inventory-use]').isDisabled(),true);
  await page.screenshot({path:'test-results/'+name+'-thumb-inventory-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await panel.locator('[data-field-command=items]').waitFor();
  await panel.locator('[data-inventory-transfer]').tap();
  assert.equal(await selected.count(),0);
  await panel.locator('[data-inventory-tab=hizuki]').tap();
  assert.match(await selected.innerText(),/×2/);
  await page.screenshot({path:'test-results/'+name+'-thumb-inventory-landscape.png'});
  await panel.locator('[data-menu-close]').tap();
  await panel.locator('[data-menu-close]').tap();
  await panel.waitFor({state:'hidden'});
  await dock(page.locator('#pad'),page.locator('#hero-status-button'),page.locator('#action'),false);
  await page.setViewportSize({width:393,height:852});
  await page.locator('#action').click({timeout:90000});
  await page.locator('#story:not([hidden])').waitFor();
  await page.setViewportSize({width:852,height:393});
  await page.locator('#story[data-placement]').waitFor();
  await page.waitForFunction(()=>document.querySelector('#story').dataset.subjectOverlap==='0',{},{timeout:15000});
  await page.locator('#line').tap();
  for(let i=0;i<2;i++)await page.locator('#action').click();
  await page.locator('#story-hint').filter({hasText:'閉'}).waitFor();
  await page.locator('#action').click();
  await page.locator('#story').waitFor({state:'hidden'});
  // Use the real hosted room factory at the authored NPC approach rather than
  // navigating a long pathway with timing dependent movement.
  await page.route('**/ui-room-harness.html?qa=1',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main id="host"></main>'}));
  await page.goto(base+'ui-room-harness.html?qa=1');
  await page.evaluate(async()=>{
   const {createLakeRooms}=await import('./game/lake-rooms.mjs');
   const {roomResidents}=await import('./prototypes/current/dist/lake-interior-3d/residents.mjs');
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
  await room.locator('#action').click({timeout:90000});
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
  await room.locator('#speech-line').tap();
  await room.locator('#speech').waitFor({state:'hidden'});
  assert.equal(await room.locator('#pad').isVisible(),true);
  assert.deepEqual(errors,[]);
  console.log(name+' readable UI: isolated battle viewport, rotate, outdoor pages, hosted room A-close');
 }finally{await context.close();await browser.close();}
}
