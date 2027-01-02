// New title entry with empty browser storage. Only real UI interaction and movement.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initialYaw} from '../game/view.mjs';
const engine=process.env.WALK_ENGINE??'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
const page=await ctx.newPage();page.setDefaultTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));fs.mkdirSync('test-results',{recursive:true});
const game=page.locator('#game'),base=process.env.MAP_TEST_URL;
const xy=()=>game.evaluate(e=>({x:Number(e.dataset.x),z:Number(e.dataset.z),zone:e.dataset.zone,battle:e.dataset.encounter,state:e.dataset.encounterState,loading:e.dataset.encounterLoading}));
async function walkTo(x,z,zone){
 // Drive the real portrait swipe event handlers at frame boundaries. The old
 // round-trip mouse controller overshot on loaded Chromium runners.
 return page.evaluate(({x,z,zone,yaw})=>new Promise((resolve,reject)=>{
  const canvas=document.querySelector('#view'),g=document.querySelector('#game'),b=canvas.getBoundingClientRect();
  const ox=b.x+b.width*.52,oy=b.y+b.height*.53,id=791;
  const read=()=>({x:Number(g.dataset.x),z:Number(g.dataset.z),zone:g.dataset.zone,battle:g.dataset.encounter,state:g.dataset.encounterState,loading:g.dataset.encounterLoading});
  const event=(type,dx=0,dy=0)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:true,button:0,buttons:type==='pointerup'?0:1,clientX:ox+dx,clientY:oy+dy}));
  let began=false,last=read(),lastMove=performance.now(),started=lastMove;
  function stop(p,why){if(began)event('pointerup');if(why)reject(Error(why+' '+JSON.stringify({x,z,p})));else resolve(p);}
  function frame(){
   const p=read(),now=performance.now(),d=Math.hypot(x-p.x,z-p.z);
   if(p.zone!==zone||p.battle||p.loading||d<.23)return stop(p);
   if(now-started>90000)return stop(p,'walk timed out');
   if(Math.hypot(p.x-last.x,p.z-last.z)>.02){last=p;lastMove=now;}
   if(now-lastMove>15000)return stop(p,'walk blocked');
   if(!began&&Number(document.querySelector('#route-fade').style.opacity||0)>.01){requestAnimationFrame(frame);return;}
   if(!began){event('pointerdown');began=true;}
   const wx=(x-p.x)/d,wz=(z-p.z)/d,sx=wx*Math.cos(yaw)+wz*Math.sin(yaw),sy=-wx*Math.sin(yaw)+wz*Math.cos(yaw);
   event('pointermove',sx*18,sy*18);
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }),{x,z,zone,yaw:initialYaw});
}
try{
 await ctx.addInitScript(()=>{let s=91;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};});
 await page.goto(base+'?graphics=balanced',{waitUntil:'domcontentloaded'});
 await game.locator('xpath=.').waitFor();await page.locator('#game[data-ready=true]').waitFor();
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('story:')).length),0);
 await page.locator('#opening-start').tap();const slot=page.locator('.save-slot-dialog[open] [data-save-slot="1"]');if(await slot.isVisible())await slot.tap();
 await page.locator('#game[data-cinema=playing]').waitFor();
 await page.locator('#opening-skip').tap();await page.locator('#game[data-cinema=done][data-zone=valley]').waitFor();console.log('fresh start',await xy());
 // A cold tab must start with the same starting equipment as a resumed save.
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=status]').tap();
 assert.equal(await page.locator('[data-field-page=status] [data-stat=atk]').innerText(),'15','cold start wood sword');
 assert.equal(await page.locator('[data-field-page=status] [data-stat=def]').innerText(),'10','cold start travel wear');
 await page.locator('[data-menu-close]').tap();await page.locator('[data-menu-close]').tap();
 console.log('fresh starter equipment confirmed');
 // A player can leave before the optional tea conversation, bypassing the valley frog.
 for(const [x,z] of [[-6.86,14.98],[-5.86,16.4],[-4.92,17.45],[-4.41,18.39],[-4.08,19.35]]){const p=await walkTo(x,z,'valley');console.log('valley',p);if(p.zone!=='valley')break;}
 await page.locator('#game[data-zone=field]').waitFor();
 for(const [x,z] of [[-12.5,3.05],[-10,2],[-8,1.35],[-5,.8],[-1,2.1]]){const p=await walkTo(x,z,'field');console.log('field',p);if(p.battle||p.loading)break;}
 await page.locator('#game[data-encounter]').waitFor();console.log('first encounter',await xy());
 await page.screenshot({path:'test-results/fresh-first-encounter-'+engine+'.png'});
 assert.match(await game.getAttribute('data-encounter'),/frog$/,'fresh adventurer must encounter a manageable frog first');
 for(let t=0;t<8;t++){
  await page.waitForFunction(()=>['ready','win','lose'].includes(document.querySelector('#game').dataset.encounterState));
  const s=await game.getAttribute('data-encounter-state');if(s!=='ready'){assert.equal(s,'win');break;}
  await page.locator('[data-move=attack]:not([hidden])').tap();
  await page.waitForTimeout(500);
 }
 await page.locator('#game[data-encounter-state=win]').waitFor();await page.screenshot({path:'test-results/fresh-first-win-'+engine+'.png'});
 await page.locator('[data-move=close]:not([hidden])').tap();await page.locator('#game:not([data-encounter])').waitFor();
 assert.deepEqual(errors,[]);console.log('new game first battle won and field resumed');
}catch(e){console.log('failure',e.message,await xy(),errors);await page.screenshot({path:'test-results/fresh-opening-failure-'+engine+'.png'}).catch(()=>{});throw e;}
finally{await ctx.close();await browser.close();}

