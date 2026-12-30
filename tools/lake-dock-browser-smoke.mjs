// Real game, saved party at the reported edge of the opposite-bank dock.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8791/game/';
const launch={};
if(process.env.LOCAL_CHROMIUM==='1'){
 const {default:binary}=await import('@sparticuz/chromium');
 Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});
}
const browser=await driver.launch(launch);
fs.mkdirSync('test-results',{recursive:true});
const p={x:26.76,z:-31.72};
try{
 let saved;const initial=checkpoint('lake',p,2);
 assert(writeSuspend({getItem:()=>null,setItem:(_k,v)=>saved=v},initial));
 const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
 try{
  await page.goto(base+'?graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
  assert.equal(await page.locator('html').getAttribute('data-release-mode'),'production');
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
  const game=page.locator('#game[data-zone=lake][data-cinema=done]');
  await game.waitFor({timeout:120000});
  await page.waitForTimeout(1100);
  const read=()=>game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z}));
  assert.deepEqual(await read(),p);
  await page.screenshot({path:'test-results/'+engine+'-lake-far-dock-portrait.png',timeout:120000});
  await page.setViewportSize({width:852,height:393});
  await page.waitForTimeout(1100);
  assert.deepEqual(await read(),p);
  await page.screenshot({path:'test-results/'+engine+'-lake-far-dock-landscape.png',timeout:120000});
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
  console.log(engine,'opposite bank, same saved position and two viewport shapes; no runtime errors');
 }finally{await ctx.close();}
}finally{await browser.close();}
