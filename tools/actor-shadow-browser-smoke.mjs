import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';

const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8791/game/';
const launch={};if(process.env.LOCAL_CHROMIUM==='1'){const {default:binary}=await import('@sparticuz/chromium');Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});}
const browser=await driver.launch(launch);fs.mkdirSync('test-results',{recursive:true});
const partySize=Number(process.env.SHADOW_PARTY??2);
try{
 for(const on of [false,true]){
  const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
  let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},{...checkpoint('field',{x:1,z:7},partySize),face:[1,0]}));
  await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
  try{
   await page.goto(base+'?graphics=balanced&perf=1'+(on?'&actorShadow=1':''),{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   assert.equal(await page.locator('html').getAttribute('data-release-mode'),'production');
   assert.equal(await page.locator('.performance-hud').isVisible(),false,'no performance overlay on title');
   await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
   const game=page.locator('#game[data-zone=field][data-cinema=done]');
   await game.waitFor({timeout:90000});
   await page.locator('.performance-hud').waitFor({state:'visible',timeout:90000});
   await page.waitForFunction(on=>{try{const s=JSON.parse(document.querySelector('#game').dataset.perfMetrics);return s.shadow.actorShadowActive===on&&s.draw.frames>0&&s.renderer.calls>0&&s.renderer.wholeFrame;}catch{return false;}},on,{timeout:120000});
   // Give the companion async GLTF loader time, then capture the same field
   // and graphics profile with and without actor projection.
   await page.waitForTimeout(2500);
   const read=async()=>JSON.parse(await game.getAttribute('data-perf-metrics'));
   const first=await read();
   assert.equal(first.shadow.count,on?2:1);
   assert.equal(first.shadow.estimatedBytes,on?8*1024*1024+256*256*8:8*1024*1024,'only the estimated shadow render targets, not all GPU memory');
   assert.ok(first.renderer.wholeFrame);
   assert.ok(first.raf.avgMs>0&&first.draw.p90Ms>0);
   console.log(engine,'party',partySize,on?'actor-on':'actor-off',JSON.stringify(first));
   await page.screenshot({path:'test-results/'+engine+'-actor-shadow-'+partySize+'-'+(on?'on':'off')+'-landscape.png',timeout:90000});
   await page.setViewportSize({width:393,height:852});await page.waitForTimeout(1400);
   const second=await read();assert.equal(second.shadow.actorShadowActive,on);assert.equal(second.shadow.count,first.shadow.count);
   await page.screenshot({path:'test-results/'+engine+'-actor-shadow-'+partySize+'-'+(on?'on':'off')+'-portrait.png',timeout:90000});
   if(on){
    const toggle=page.locator('.actor-shadow-toggle');await toggle.tap({timeout:30000});
    await page.waitForFunction(()=>{try{const s=JSON.parse(document.querySelector('#game').dataset.perfMetrics);return !s.shadow.actorShadowActive&&s.shadow.count===1;}catch{return false;}},{},{timeout:120000});
    await page.screenshot({path:'test-results/'+engine+'-actor-shadow-'+partySize+'-same-scene-off-portrait.png',timeout:90000});
    await toggle.tap({timeout:30000});
    await page.waitForFunction(()=>{try{const s=JSON.parse(document.querySelector('#game').dataset.perfMetrics);return s.shadow.actorShadowActive&&s.shadow.count===2;}catch{return false;}},{},{timeout:120000});
   }else assert.equal(await page.locator('.actor-shadow-toggle').count(),0);
   assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
  }catch(error){await page.screenshot({path:'test-results/'+engine+'-actor-shadow-'+(on?'on':'off')+'-failure.png',timeout:90000}).catch(()=>{});throw error;}finally{await ctx.close();}
 }
}finally{await browser.close();}
