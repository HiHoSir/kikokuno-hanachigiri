import {createRequire} from 'node:module';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {MOON_SHELLS} from '../game/moon-shells.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
const {chromium}=createRequire(import.meta.url)('playwright'),id='moon-shell-foothill-west',p=MOON_SHELLS[id];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('screens',{recursive:true});
try{
 for(const discovered of [false,true]){
  const state=checkpoint(p.zone,{x:p.x,z:p.z-.8},2),bytes={};state.face=[0,1];if(discovered)state.handled.push('moon-shell-west-cape');
  assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},state));
  const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);
  try{
   await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))localStorage.setItem(k,v);},bytes);
   await page.goto('http://127.0.0.1:8897/game/?graphics=balanced&v=bambooFlask1',{waitUntil:'domcontentloaded'});await page.locator('#game[data-ready=true]').waitFor();await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-cinema=done][data-zone=field][data-hero="3d"]').waitFor();await page.waitForTimeout(1800);
   const at=await page.locator('#game').getAttribute('data-at');assert.equal(at===id,discovered);
   await page.screenshot({path:'screens/return-shore-'+(discovered?'after':'before')+'.png'});
   if(discovered){
    await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor();assert.match(await page.locator('#line').textContent(),/貝殻/);await page.keyboard.press('e');await page.waitForTimeout(250);assert.notEqual(await page.locator('#game').getAttribute('data-at'),id);
    await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await page.locator('#opening-resume:not([disabled])').waitFor();const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),saveKey('suspend',1)));assert.ok(saved.handled.includes(id));
   }
   assert.deepEqual(errors,[]);console.log('first shell discovered:',discovered,'actual early-shore eligibility verified');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
