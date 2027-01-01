import {trackBattleReturn,assertBattleReturnHidden} from './battle-hud-return-qa.mjs';
// Check the real battle result and settlement inside an isolated QA save.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const name=process.env.DROP_ENGINE||'chromium',engine=name==='webkit'?webkit:chromium;
const browser=await engine.launch(name==='chromium'&&process.env.HUMAN_CHROMIUM?{executablePath:process.env.HUMAN_CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {});
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:8770/';
await fs.mkdir('test-results',{recursive:true});
try{
 for(const [enemy,gear,label,force,viewport] of [
  ['mouse','bambooKnot','笹結びのお守り',true,{width:393,height:852}],
  ['mirrorSpirit','mirrorCharm','水鏡の勾玉',false,{width:852,height:393}]
 ]){
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  try{
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'game/qa.html?debug=1&qa=1&enemy='+enemy+'&rank=99&roll=hit&graphics=balanced'+(force?'&rareDrop=1':''),{waitUntil:'domcontentloaded',timeout:120000});
   const g=page.locator('#game');
   await page.locator('#debug-launch-button').tap({timeout:90000});
   await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:90000});
   await page.locator('[data-move=attack]:not([hidden])').tap({timeout:90000});
   await page.locator('#game[data-encounter-state=win]').waitFor({timeout:90000});
   assert.deepEqual(JSON.parse(await g.getAttribute('data-rare-gear')),[gear]);
   const line=page.locator('#skirmish-line');
   const text=await line.evaluate(node=>{const copy=node.cloneNode(true);copy.querySelectorAll('rt').forEach(n=>n.remove());return copy.textContent;});
   assert.ok(text.includes(label+'を手に入れた。'),text);
   await page.screenshot({path:'test-results/rare-drop-'+name+'-'+enemy+'.png'});
   await trackBattleReturn(page);
   await page.locator('[data-move=close]:not([hidden])').tap({timeout:90000});
   await page.waitForFunction(()=>document.querySelector('#game')?.dataset.rareGearSettled,{},{timeout:90000});
   await assertBattleReturnHidden(page);
   assert.deepEqual(JSON.parse(await g.getAttribute('data-rare-gear-settled')),{[gear]:1});
   assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),null);
   assert.deepEqual(errors,[]);
   console.log(name,enemy,label,'reward shown and owned once; real save untouched');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
