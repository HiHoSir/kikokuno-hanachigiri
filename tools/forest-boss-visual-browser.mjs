// QA only: use the real battle state and forest scene, not a static model viewer.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('test-results',{recursive:true});
try{
 for(const [width,height] of [[852,393],[393,852]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
  await page.goto(process.env.FOREST_QA_URL+'qa.html?qa=1&debug=1&enemy=forestWrath&rank=15&party=1&roll=hit&graphics=balanced',{waitUntil:'domcontentloaded'});
  await page.locator('#debug-launch-button:enabled').tap();await page.locator('#game[data-encounter-state=ready]').waitFor();
  const tap=id=>page.locator('[data-move="'+id+'"]:not([hidden])').tap();await tap('attack');await tap('guard');
  await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.battleShot==='wide'&&JSON.parse(d.enemyActors??'[]').some(a=>a.kind==='forestWrath'&&a.visible);});
  await page.screenshot({path:'test-results/forest-boss-actual-'+width+'.png',timeout:120000});
  assert.deepEqual(errors,[]);console.log(width,height,'real active boss model with battle camera verified');await ctx.close();
 }
}finally{await browser.close();}
