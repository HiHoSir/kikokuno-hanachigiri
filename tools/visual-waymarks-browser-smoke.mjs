import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {initialYaw} from '../game/view.mjs';
import {LAKE_FRONT_IN,LAKE_FRONT_START} from '../game/lakeside.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8787/game/';
const browser=await driver.launch();fs.mkdirSync('test-results',{recursive:true});
const cases=[
 {zone:'valley',exit:'field',p:{x:-5.86,z:16.4},heading:[.5,.8660254],viewport:{width:393,height:852}},
 {zone:'lake',exit:'world',p:LAKE_FRONT_START,heading:LAKE_FRONT_IN.map(v=>-v),viewport:{width:852,height:393}}
];
try{
 for(const {zone,exit,p,heading,viewport} of cases){
  let saved;const initial=checkpoint(zone,p,1);initial.handled=[...initial.handled,'old-road-frog'];
  assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},initial));
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
  try{
   await page.goto(base+'?graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
   await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
   const game=page.locator('#game[data-zone='+zone+'][data-cinema=done]');await game.waitFor({timeout:90000});
   await page.waitForTimeout(400);
   await page.screenshot({path:'test-results/'+engine+'-waymark-'+zone+'.png'});
   const portrait=viewport.width<viewport.height,b=await page.locator(portrait?'#view':'#pad').boundingBox(),ox=b.x+b.width*(portrait?.52:.5),oy=b.y+b.height*(portrait?.53:.5),d=portrait?27:b.width*.24;
   const [wx,wz]=heading,sx=wx*Math.cos(initialYaw)+wz*Math.sin(initialYaw),sy=-wx*Math.sin(initialYaw)+wz*Math.cos(initialYaw);
   try{
    await page.mouse.move(ox,oy);await page.mouse.down();await page.mouse.move(ox+sx*d,oy+sy*d,{steps:4});
    await page.locator('#game[data-zone='+exit+']').waitFor({timeout:90000});
   }finally{await page.mouse.up();}
   assert.deepEqual(errors,[]);
   console.log(engine,zone,'physical exit waymark route unchanged, crossed to',exit);
  }catch(e){await page.screenshot({path:'test-results/'+engine+'-waymark-'+zone+'-failure.png'});throw e;}finally{await ctx.close();}
 }
}finally{await browser.close();}
