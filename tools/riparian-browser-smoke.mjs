// Isolated production-game visual QA for the actual bank-side scenery.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:41723/game/';
const launch={};
if(process.env.LOCAL_CHROMIUM==='1'){
 const {default:binary}=await import('@sparticuz/chromium');
 Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});
}
const browser=await driver.launch(launch);fs.mkdirSync('test-results',{recursive:true});
const cases=[
 {zone:'field',p:{x:-6.0,z:5.3},name:'foothill',viewport:{width:852,height:393}},
 {zone:'valley',p:{x:10.6,z:4.0},name:'sawane',viewport:{width:393,height:852}},
 {zone:'lake',p:{x:-8.1,z:-10.1},name:'lakeside',viewport:{width:852,height:393}}
];
try{
 for(const {zone,p,name,viewport} of cases){
  let saved;const initial=checkpoint(zone,p,1);initial.handled=[...initial.handled,'old-road-frog','rare-mirror-spirit'];
  assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},initial));
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
  try{
   await page.goto(base+'?graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
   await page.locator('#game[data-zone='+zone+'][data-cinema=done]').waitFor({timeout:90000});
   await page.waitForTimeout(1000);
   await page.screenshot({path:'test-results/'+engine+'-riparian-'+name+'.png'});
   assert.deepEqual(errors,[]);
   console.log(engine,name,'production bank-side scene rendered');
  }catch(e){await page.screenshot({path:'test-results/'+engine+'-riparian-'+name+'-failure.png'});throw e;}
  finally{await ctx.close();}
 }
}finally{await browser.close();}
