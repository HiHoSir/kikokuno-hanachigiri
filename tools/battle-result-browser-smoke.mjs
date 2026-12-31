import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base=(process.env.MAP_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
fs.mkdirSync('screens',{recursive:true});
try{
 for(const [party,width,height] of [[0,393,852],[1,852,393]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  try{
   const page=await context.newPage();page.setDefaultTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/game/qa.html?qa=1&debug=1&enemy=frog&rank=99&roll=hit&graphics=balanced'+(party?'&party=1':''),{waitUntil:'domcontentloaded'});
   await page.locator('#debug-launch-button').tap();await page.locator('#game[data-encounter-state=ready]').waitFor();
   assert.ok(await page.locator('#skirmish-vitals').isVisible(),'stats stay visible during fight');
   await page.locator('[data-move=attack]:not([hidden])').tap();
   if(party&&await page.locator('#game[data-encounter-state=ready]').isVisible())await page.locator('[data-move=attack]:not([hidden])').tap();
   await page.locator('#game[data-encounter-state=win]').waitFor();
   assert.ok(!(await page.locator('#skirmish-vitals').isVisible()),'result has no vitals');
   assert.ok(!(await page.locator('#skirmish-name').isVisible()),'result has no name header');
   const line=await page.locator('#skirmish-line').evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent});
   assert.match(line,/改心した/);assert.match(line,/心/);assert.match(line,/両/);
   assert.ok(await page.locator('[data-move=close]:not([hidden])').isVisible());
   await page.screenshot({path:'screens/battle-result-'+(party?'party':'solo')+'.png',timeout:120000});await page.locator('[data-move=close]:not([hidden])').tap();
   assert.deepEqual(errors,[]);console.log(party?'party':'solo','result verified, stats hidden, gains retained',line);
  }finally{await context.close()}
 }
}finally{await browser.close()}
