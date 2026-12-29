import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {initialYaw} from '../game/view.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8782/game/';
const launch={};if(process.env.LOCAL_CHROMIUM==='1'){const {default:binary}=await import('@sparticuz/chromium');Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});}
const browser=await driver.launch(launch);fs.mkdirSync('test-results',{recursive:true});
try{
 for(const aquatic of [false,true]){
 const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},checkpoint('field',aquatic?{x:-4.13,z:3}:{x:-6,z:6.03},1)));
 await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
 try{
  await page.goto(base+'?graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
  await page.locator('#game[data-zone=field][data-cinema=done]').waitFor({timeout:90000});
  await page.locator('#field-compass:not([hidden])').waitFor({timeout:30000});
  const g=page.locator('#game'),start=Number(await g.getAttribute('data-z'));assert.ok(aquatic?start>2.9&&start<3.1:start>5.6);
  await page.screenshot({path:'test-results/'+engine+'-foothill-compass'+(aquatic?'-water':'')+'.png'});
  const b=await page.locator('#view').boundingBox(),x=b.x+b.width*.52,y=b.y+b.height*.53;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-(aquatic?Math.cos(initialYaw):Math.sin(initialYaw))*27,y+(aquatic?Math.sin(initialYaw):-Math.cos(initialYaw))*27,{steps:4});
  try{
   await page.locator('#game[data-encounter=rare-mirror-spirit]').waitFor({timeout:90000});
  }finally{await page.mouse.up();}
  if(aquatic){const v=await g.getAttribute('data-encounter-water-y');assert.notEqual(v,null,'enemy must be at surface rather than underwater or on land');assert.ok(Number.isFinite(Number(v)));const hx=Number(await g.getAttribute('data-x')),hz=Number(await g.getAttribute('data-z'));assert.ok(Math.abs(hx+4.13)<.5&&Math.abs(hz-3)<.3,'hero stays on the bank');}
  await page.locator('#field-compass[hidden]').waitFor({state:'attached',timeout:30000});
  await page.screenshot({path:'test-results/'+engine+'-foothill-mirror-encounter'+(aquatic?'-water':'')+'.png'});
  assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
  console.log(engine,aquatic?'water surface encounter from bank':'upstream encounter','compass shown in field, hidden in battle');
 }catch(e){await page.screenshot({path:'test-results/'+engine+'-foothill-mirror-failure.png'});throw e;}finally{await ctx.close();}
 }
}finally{await browser.close();}
