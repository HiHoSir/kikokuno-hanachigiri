// Real game QA entry, not a synthetic battle. Compare identical Tengu
// encounters at rank 10 and normal hit with isolated explicit loadouts.
import {webkit,chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.BASE??'http://127.0.0.1:8765',engine=process.env.ELEMENT_ENGINE==='chromium'?chromium:webkit;
const browser=await engine.launch();fs.mkdirSync('test-results',{recursive:true});
try{
 for(const [gear,damage,viewport] of [['earthBlade',18,{width:393,height:852}],['windCutter',17,{width:852,height:393}]]){
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/game/index.html?debug=1&qa=1&enemy=tengu&rank=10&roll=hit&graphics=balanced&heroGear='+gear);
   const game=page.locator('#game');await page.locator('#debug-launch-button').tap({timeout:120000});
   await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:120000});
   const move=id=>page.locator('[data-move='+id+']:not([hidden])').tap({timeout:90000});
   await move('attack');await move('guard');
   // The text is transient; the debug readout preserves the exact HP.
   await page.waitForFunction(expected=>document.querySelector('#debug-live-detail').textContent.includes(expected+'/168'),168-damage,{timeout:90000});
   const hpText=await page.locator('#debug-live-detail').textContent();
   assert.ok(hpText.replace(/\s+/g,'').includes((168-damage)+'/168'),hpText);
   await page.screenshot({path:'test-results/element-'+gear+'.png'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),null);
   assert.deepEqual(errors,[]);
   console.log(gear,damage,'damage, actual Tengu at rank 10, save isolated');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
