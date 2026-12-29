import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {initialYaw} from '../game/view.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.WALK_QA_URL??'http://127.0.0.1:8784/game/';
const browser=await driver.launch();fs.mkdirSync('test-results',{recursive:true});
const cases=[{zone:'valley',p:{x:6,z:-14},viewport:{width:852,height:393}},{zone:'lake',p:{x:-3.7,z:-9.72},viewport:{width:393,height:852}}];
try{
 for(const {zone,p,viewport} of cases){
  let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},checkpoint(zone,p,1)));
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
  try{
   await page.goto(base+'?qa=1&graphics=balanced',{timeout:120000,waitUntil:'domcontentloaded'});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   assert.equal(await page.locator('html').getAttribute('data-release-mode'),null);
   await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
   const game=page.locator('#game[data-zone='+zone+'][data-cinema=done][data-camera-clearance][data-exploration-hero-ndc]');
   await game.waitFor({timeout:90000});
   await page.waitForTimeout(650);
   const read=()=>game.evaluate(el=>({x:Number(el.dataset.x),z:Number(el.dataset.z),camera:JSON.parse(el.dataset.cameraClearance),hero:JSON.parse(el.dataset.explorationHeroNdc)}));
   const initial=await read();
   assert.ok(Math.hypot(initial.x-p.x,initial.z-p.z)<.06,JSON.stringify(initial));
   const valid=q=>q.camera.clear&&Math.abs(q.hero[0])<1&&Math.abs(q.hero[1])<1&&Math.abs(q.hero[2])<1;
   assert.ok(valid(initial),JSON.stringify(initial));
   await page.screenshot({path:'test-results/'+engine+'-rear-'+zone+'-start.png'});
   // Actual eastbound user input behind the building. Movement passes the
   // roof edge while frame probes sample the camera after interpolation.
   const sx=Math.cos(initialYaw),sy=-Math.sin(initialYaw),portrait=viewport.width<viewport.height;
   const b=await page.locator(portrait?'#view':'#pad').boundingBox(),ox=b.x+b.width*(portrait?.52:.5),oy=b.y+b.height*(portrait?.53:.5),d=portrait?27:b.width*.24;
   // Install the recorder before driving input. The Playwright mouse move
   // itself may take several frames on a loaded runner; sampling after that
   // call skips the intermediate movement entirely.
   await game.evaluate(el=>{
    const frames=[],sample=()=>{
     const d=el.dataset;
     if(d.cameraClearance&&d.explorationHeroNdc)frames.push({x:Number(d.x),z:Number(d.z),camera:JSON.parse(d.cameraClearance),hero:JSON.parse(d.explorationHeroNdc)});
    };
    window.__rearCameraFrames=frames;sample();
    window.__rearCameraObserver=new MutationObserver(sample);
    window.__rearCameraObserver.observe(el,{attributes:true,attributeFilter:['data-exploration-hero-ndc']});
   });
   try{
    await page.mouse.move(ox,oy);await page.mouse.down();await page.mouse.move(ox+sx*d,oy+sy*d,{steps:4});
    await page.waitForFunction(x=>window.__rearCameraFrames.some(q=>q.x>x+.65),initial.x,{timeout:12000});
   }finally{await page.mouse.up();}
   await page.waitForTimeout(400);
   const samples=await page.evaluate(()=>{window.__rearCameraObserver.disconnect();return window.__rearCameraFrames;});
   const moved=samples.filter((q,i)=>i>0&&Math.hypot(q.x-samples[i-1].x,q.z-samples[i-1].z)>.005);
   const maximum=Math.max(initial.x,...samples.map(q=>q.x));
   assert.ok(maximum>initial.x+.35&&moved.length>=2,JSON.stringify({initial,maximum,movementFrames:moved.length}));
   for(const q of samples)assert.ok(valid(q),JSON.stringify(q));
   assert.ok(valid(await read()));await page.screenshot({path:'test-results/'+engine+'-rear-'+zone+'-end.png'});
   assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
   console.log(engine,zone,'rear walkway: camera clear, hero on-screen, save intact',moved.length,'movement frames of',samples.length);
  }catch(error){await page.screenshot({path:'test-results/'+engine+'-rear-'+zone+'-failure.png'});throw error;}finally{await ctx.close();}
 }
}finally{await browser.close();}
