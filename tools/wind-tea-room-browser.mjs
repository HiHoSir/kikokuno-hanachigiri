import assert from 'node:assert/strict';
import {roomPlotFor,roomExteriorPoint} from '../game/room-entrances.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';

// Run after the roadside tea outdoor checks, with the hero back in the yard.
// Everything except reading renderer QA coordinates uses actual game controls.
export async function checkWindTeaRoom(page,name,game){
 const door=roomPlotFor('world','tea').door;
 const outer=page.locator('dialog.lake-room[open]');
 const roomFrame=()=>page.frameLocator('iframe.lake-room__frame');
 const roomReady=()=>page.locator('dialog.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:120000});
 const readOuter=()=>game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw}));
 const readInner=()=>roomFrame().locator('#view').evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:.245}));
 async function steer(read,target,tolerance,stop=async()=>false,max=85000,allowRetry=false){
  const held=new Set();let last=null;const until=Date.now()+max;
  try{
   while(Date.now()<until){
    if(await stop())return true;
    const q=await read(),dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);last=q;
    if(d<tolerance)return true;
    const side=(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))/d,down=(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw))/d;
    const next=new Set();
    if(Math.abs(side)>.29)next.add(side>0?'ArrowRight':'ArrowLeft');
    if(Math.abs(down)>.29)next.add(down>0?'ArrowDown':'ArrowUp');
    for(const k of [...held])if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}
    // The room clears held keys on focus/orientation changes. Reassert actual
    // keyboard input rather than assuming the browser still holds our last keys.
    for(const k of next){await page.keyboard.down(k);held.add(k);}
    await page.waitForTimeout(100);
   }
   if(allowRetry)return false;
   assert.fail('tea doorway steering did not reach '+JSON.stringify({target,last}));
  }finally{for(const k of held)await page.keyboard.up(k);}
 }
 const loadCount=await game.getAttribute('data-scene-loads');
 // With keyboard steps and a slow software GPU, a .20 m staging target can
 // oscillate forever (observed Chromium position 109.01,-36.65, just .29 m away).
 // Approach from the actual outside of the line, then walk across it. If we
 // overshoot beside the doorway, step back and try again; opening the real room
 // remains mandatory. No coordinate writes or widened gameplay hitbox.
 await steer(readOuter,toContinuousWorld({x:193.4,z:139.5}),.40,()=>outer.isVisible());
 for(let attempt=0;attempt<4&&!await outer.isVisible();attempt++){
  const staged=await steer(readOuter,{x:door.x,z:door.front+1.18},.34,()=>outer.isVisible(),20000,true);
  if(await outer.isVisible())break;
  if(!staged)continue;
  await steer(readOuter,{x:door.x,z:door.front+.12},.08,()=>outer.isVisible(),15000,true);
 }
 assert.ok(await outer.isVisible(),'tea door must open by walking across the actual entrance line');
 await roomReady();
 await roomFrame().locator('#view[data-ready=true][data-place=tea]').waitFor({timeout:120000});
 await page.locator('#field-compass').waitFor({state:'hidden',timeout:30000});
 assert.equal(await page.locator('iframe.lake-room__frame').getAttribute('title'),'峠の茶屋');
 assert.equal(await game.getAttribute('data-scene-loads'),loadCount);
 await page.screenshot({path:'test-results/'+name+'-wind-teahouse-indoor.png'});

 // Walk to the existing order counter and open the same live shop using a tap.
 // The real order marker becomes available before reaching a particular
 // coordinate; test a usable approach rather than pixel-perfect steering.
 const orderReady=async()=>{
  const q=await readInner();
  return q.x>90&&q.x<165&&q.z>=128&&q.z<174&&await roomFrame().locator('#target-marker').isVisible();
 };
 await steer(readInner,{x:126,z:149},9,orderReady);
 await roomFrame().locator('#screen').tap();
 await roomFrame().locator('#room-service[open]').waitFor({timeout:45000});
 assert.match(await roomFrame().locator('[data-gear-goods]').innerText(),/6.*両/);
 await roomFrame().locator('#room-service [data-gear-goods] button').first().tap();
 assert.match(await roomFrame().locator('[data-result]').innerText(),/回復|元気/);
 await roomFrame().locator('#room-service [autofocus]').tap();
 await roomFrame().locator('#room-service').waitFor({state:'hidden'});

 // Save via the common room menu, then resume the exact indoor position.
 const saved=await readInner();
 const recordBefore=await page.evaluate(()=>localStorage.getItem('hanachigiri:story:record'));
 await roomFrame().locator('#room-menu:not([disabled])').tap();
 await page.locator('#hero-status-panel[open]').waitFor();
 await page.locator('[data-field-command=suspend]').tap();
 await page.locator('#suspend:not([disabled])').tap();
 await page.locator('#opening-resume:not([disabled])').waitFor({timeout:90000});
 assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:record')),recordBefore);
 await page.locator('#opening-resume').tap();
 await roomReady();
 await roomFrame().locator('#view[data-ready=true][data-place=tea]').waitFor({timeout:120000});
 const resumed=await readInner();assert.ok(Math.hypot(resumed.x-saved.x,resumed.z-saved.z)<1.0,'resume returns to actual interior point');

 // The existing outward contact line closes the room; no custom exit button.
 await steer(readInner,{x:119,z:280},9);
 await steer(readInner,{x:122,z:309},1,async()=>!await outer.isVisible());
 await outer.waitFor({state:'hidden',timeout:45000});
 const exterior=roomExteriorPoint('world','tea');
 await page.waitForFunction(p=>{const e=document.querySelector('#game');return e.dataset.zone==='world'&&Math.hypot(+e.dataset.x-p.x,+e.dataset.z-p.z)<.3&&!e.dataset.lakeRoom;},exterior,{timeout:30000});
}
