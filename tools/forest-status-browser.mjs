import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base=process.env.FOREST_QA_URL;
fs.mkdirSync('test-results',{recursive:true});
try{
 for(const [width,height] of [[393,852],[852,393]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage();page.setDefaultTimeout(150000);const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
  const tap=move=>page.locator('[data-move="'+move+'"]:not([hidden])').tap();
  const waitState=()=>page.locator('#game[data-encounter-state=ready]').waitFor();
  const states=()=>page.locator('#game').evaluate(e=>JSON.parse(e.dataset.battleAilments));
  const party=()=>page.locator('#game').evaluate(e=>JSON.parse(e.dataset.partyBattle));
  await page.goto(base+'qa.html?qa=1&debug=1&enemy=forestSnake&rank=14&party=1&foeArt=poison&roll=hit&statusQA=1&graphics=balanced',{waitUntil:'domcontentloaded'});
  await page.locator('#debug-launch-button:enabled').tap();await waitState();
  await tap('guard');await tap('guard');
  await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.encounterState==='ready'&&JSON.parse(d.partyBattle).turn===1;});
  assert.equal((await states()).hizuki.poison,2);assert.ok(await page.locator('.battle-ailment-badge').isVisible());
  const before=(await party()).hp;
  await page.screenshot({path:'test-results/status-'+width+'-poison.png',timeout:150000});
  await tap('items');await tap('antidote');await tap('guard');
  await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.encounterState==='ready'&&JSON.parse(d.partyBattle).turn===2;});
  assert.equal((await states()).hizuki.poison,undefined);assert.equal((await party()).hp,before);
  // The same battle supports per-enemy sleep and the temporary status display.
  await tap('guard');await tap('spells');await tap('whiteLullaby');
  await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.encounterState==='ready'&&JSON.parse(d.partyBattle).turn===3;});
  assert.equal((await states()).foes[0].sleep,1);assert.ok(await page.locator('#skirmish-foe-ailments').isVisible());
  await page.screenshot({path:'test-results/status-'+width+'-sleep.png',timeout:150000});
  assert.deepEqual(errors,[]);
  console.log(width,height,'poison tick, cure, sleep, both status badges, no page/shader errors');
  await ctx.close();
 }
}finally{await browser.close();}
