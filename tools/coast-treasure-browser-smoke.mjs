import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {WIND_NORTHWEST_TRAIL,WIND_NORTHWEST_TREASURE} from '../game/wind-road-stops.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
const name=process.env.COAST_ENGINE??'chromium',driver=name==='webkit'?webkit:chromium;
const browser=await driver.launch(name==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:undefined);
const base=process.env.COAST_TEST_URL??'http://127.0.0.1:8769/game/';
fs.mkdirSync('test-results',{recursive:true});
const plain=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
const key=saveKey('suspend',1);
async function at(p,viewport,fn){
 const state=checkpoint('world',toContinuousWorld(p),2),bytes={};
 assert.ok(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
  await page.goto(base+'?graphics=balanced&v=gearExplore1');await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-cinema=done][data-zone=world]').waitFor({timeout:120000});
  await page.waitForTimeout(6000);await fn(page);assert.deepEqual(errors,[]);
 }catch(e){await page.screenshot({path:'test-results/'+name+'-coast-failure.png'}).catch(()=>{});console.error(errors);throw e;}
 finally{await ctx.close();}
}
try{
 if(!process.env.COAST_ONLY_REWARD)await at(WIND_NORTHWEST_TRAIL[4],{width:393,height:852},async page=>{
  await page.screenshot({path:'test-results/'+name+'-coast-trail.png'});
  console.log(name,'northwest trail loaded using normal saved game');
 });
 await at(WIND_NORTHWEST_TRAIL.at(-1),{width:393,height:852},async page=>{
  await page.locator('#game[data-at=wind-northwest-shell]').waitFor({timeout:30000});
  await page.screenshot({path:'test-results/'+name+'-coast-beach.png'});
  await page.locator('#view').tap({position:{x:190,y:350}});
  await page.locator('#story:not([hidden])').waitFor({timeout:30000});
  assert.match(await plain(page.locator('#story')),/潮守りのお守り/);
  await page.screenshot({path:'test-results/'+name+'-coast-reward.png'});
  for(let i=0;i<5&&await page.locator('#story:not([hidden])').count();i++){await page.locator('#story').tap();await page.waitForTimeout(200);}
  await page.locator('#story').waitFor({state:'hidden'});
  await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();
  await page.locator('#opening-resume:not([disabled])').waitFor({state:'visible',timeout:30000});
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.ok(saved.handled.includes('wind-northwest-shell'));
  assert.equal(saved.equipment.bag.tideCharm,1);
  await page.locator('#opening-resume').tap();await page.locator('#game[data-cinema=done][data-zone=world]').waitFor({timeout:120000});
  assert.notEqual(await page.locator('#game').getAttribute('data-at'),'wind-northwest-shell');
  console.log(name,'hidden shore reward, save and no repeat');
 });
}finally{await browser.close();}
