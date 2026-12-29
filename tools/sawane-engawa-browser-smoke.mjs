import {webkit} from 'playwright';
import assert from 'node:assert/strict';
import {checkpoint} from './party-qa-fixtures.mjs';
import {SAWANE_ROOM,SAWANE_PRIMARY,SAWANE_VERANDA,SAWANE_PORCH,SAWANE_FRONT} from '../game/sawane-house-layout.mjs';
import {writeSuspend} from '../game/suspend.mjs';
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8975/game/';
// The untagged CI build is the existing save-fixture entry. The public QA
// document deliberately isolates saves, so do not point a seeded save at it.
const qaBase=process.env.WALK_QA_URL??base;
const browser=await webkit.launch();
const cases=[{label:'entry',portal:SAWANE_PRIMARY,n:1,viewport:{width:852,height:393}},{label:'veranda',portal:SAWANE_VERANDA,n:2,viewport:{width:393,height:852}},{label:'old-deck',portal:SAWANE_PRIMARY,n:2,viewport:{width:852,height:393},interior:{id:SAWANE_ROOM,x:377,z:535,heading:0}}];
try {
 for(const qa of [false,true])for(const {label:caseLabel,portal,n,viewport,interior} of cases){
  const label=(qa?'qa-':'production-')+caseLabel;
  let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},{...checkpoint('valley',portal.returnPoint,n),...(interior?{interior}:{})}));
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
  try{
   const entry=qa?qaBase:base;
   await page.goto(entry+(qa?'?qa=1&graphics=balanced':'?graphics=balanced'),{timeout:120000,waitUntil:'domcontentloaded'});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   if(process.env.WALK_QA_URL)assert.equal(await page.locator('html').getAttribute('data-release-mode'),qa?null:'production','serve the correct release mode');
   await page.locator('#opening-resume').tap({timeout:30000});
   await page.locator('#game[data-zone=valley][data-cinema=done]').waitFor({timeout:90000});
   const ready=page.locator('.lake-room[data-transition=ready][data-in-room]'),view=page.frameLocator('.lake-room__frame').locator(qa?'#view[data-ready=true][data-x][data-z]':'#view[data-ready=true]');
   if(!interior){
    await page.waitForTimeout(600);
    if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+label+'-outside.png'});
    await page.keyboard.down('ArrowUp');
    try{await ready.waitFor({timeout:30000});}finally{await page.keyboard.up('ArrowUp');}
    assert.equal(await page.locator('.lake-room__frame').evaluate(f=>f.lakeRoomBridge.entryPortal),portal.key);
   }
   await ready.waitFor({timeout:90000});await view.waitFor({timeout:90000});
   if(!qa){
    assert.equal(await view.getAttribute('data-x'),null,'production must not expose QA coordinates');
   }else if(interior||portal.key==='veranda'){
    assert.equal(Number(await view.getAttribute('data-x')),377);
    assert.equal(Number(await view.getAttribute('data-z')),440);
   }else {
    assert.equal(Number(await view.getAttribute('data-x')),129);
    assert.equal(Number(await view.getAttribute('data-z')),433);
   }
   if(qa&&n===2)await view.evaluate(el=>new Promise((resolve,reject)=>{const start=performance.now();function check(){try{if(JSON.parse(el.dataset.partyPose).some(p=>p.id==='shirotae'&&p.ready&&p.clear&&p.visible))return resolve();}catch{}if(performance.now()-start>60000)return reject(Error('party not ready '+el.dataset.partyPose));requestAnimationFrame(check);}check();}));
   await page.waitForTimeout(450);
   if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+label+'-inside.png'});
   const exit=interior?SAWANE_VERANDA:portal;
   // Room bridge's iframe is focused by its presentation callback.
   await page.keyboard.down('ArrowDown');
   try{await ready.waitFor({state:'hidden',timeout:30000});}finally{await page.keyboard.up('ArrowDown');}
   await page.waitForFunction(({x,z})=>{const d=document.querySelector('#game').dataset;return Math.hypot(Number(d.x)-x,Number(d.z)-z)<.18;},exit.returnPoint,{timeout:20000});
   if(exit===SAWANE_VERANDA){const q=await page.locator('#game').evaluate(el=>({z:Number(el.dataset.z),x:Number(el.dataset.x)}));assert.ok(q.z>SAWANE_FRONT&&q.z<SAWANE_PORCH.near);}
   assert.deepEqual(errors,[]);
   assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
   if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+label+'-returned.png'});
   console.log('PASS',label,'entry, room position, exterior return, save preserved');
  }catch(e){if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+label+'-failure.png'});console.error(label,errors);throw e;}finally{await ctx.close();}
 }
} finally{await browser.close();}
