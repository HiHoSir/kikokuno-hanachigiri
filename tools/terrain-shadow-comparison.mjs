import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {EARTH_WORLD_RETURN} from '../game/earth-journey.mjs';
import {FIELD_SPAWN} from '../game/northeast-field.mjs';
const engine=process.env.SHADOW_ENGINE==='webkit'?webkit:chromium,name=engine===webkit?'webkit':'chromium';
const url=process.env.SHADOW_QA_URL??'http://127.0.0.1:8899/game/';
const pointOverride=process.env.SHADOW_POINT?.split(',').map(Number);
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});fs.mkdirSync('test-results',{recursive:true});
try{
 for(const [zone,p] of [['world',EARTH_WORLD_RETURN],['field',FIELD_SPAWN]]){
  if(process.env.SHADOW_CASE&&process.env.SHADOW_CASE!==zone)continue;
  for(const trial of [false,true]){
   const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
   const state=checkpoint(zone,pointOverride?{x:pointOverride[0],z:pointOverride[1]}:p,1),bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);
   await page.goto(url+'?qa=1&graphics=balanced&perf=1'+(trial?'&terrainShadow=1':''),{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});const game=page.locator('#game[data-zone='+zone+'][data-cinema=done]');await game.waitFor({timeout:120000});
   await page.waitForFunction(()=>{try{const q=JSON.parse(document.querySelector('#game').dataset.localShadow);return q.map&&q.receivers>0&&q.matrixValid;}catch{return false}},{},{timeout:90000});
   await page.waitForTimeout(1000);
   const read=()=>game.evaluate(e=>({shadow:JSON.parse(e.dataset.localShadow),perf:e.dataset.perfMetrics?JSON.parse(e.dataset.perfMetrics):null,x:+e.dataset.x,z:+e.dataset.z}));
   const a=await read();assert.equal(a.shadow.terrainSources>0,trial,JSON.stringify(a));const key=name+'-terrain-'+zone+(pointOverride?'-'+pointOverride.join('_'):'')+'-'+(trial?'on':'off');
   await page.screenshot({path:'test-results/'+key+'.png',timeout:120000});await page.waitForTimeout(1200);const b=await read();assert.equal(b.shadow.updates,a.shadow.updates,'idle shadows must not refresh');if(trial)assert.equal(b.shadow.terrainMask.updates,a.shadow.terrainMask.updates);await page.screenshot({path:'test-results/'+key+'-idle.png',timeout:120000});
   await page.setViewportSize({width:393,height:852});await page.waitForTimeout(700);const c=await read();assert.equal(c.shadow.updates,b.shadow.updates,'rotation must not cause shadow refresh');if(trial)assert.equal(c.shadow.terrainMask.updates,b.shadow.terrainMask.updates);await page.screenshot({path:'test-results/'+key+'-portrait.png',timeout:120000});
   assert.deepEqual(errors,[]);console.log(key,JSON.stringify({a,b,c}));await ctx.close();
  }
 }
}finally{await browser.close();}
