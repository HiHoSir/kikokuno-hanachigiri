// QA-only actual story pages, with a legal save immediately before the ritual.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {FOREST_LOCAL_POINTS} from '../game/forest-dungeon-layout.mjs';
import {FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG} from '../game/forest-dungeon-story.mjs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('test-results',{recursive:true});
try{
 const state=checkpoint('forest-sanctum',FOREST_LOCAL_POINTS.contract,2),bytes={};state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu','woodwork-intro',...FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG,'forest-anger-quelled','forest-woodcutter-agreed','forest-boundary-renewed');
 assert.ok(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
 for(const [width,height] of [[852,393],[393,852]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
  await ctx.addInitScript(b=>{for(const[k,v]of Object.entries(b))localStorage.setItem(k,v);},bytes);
  await page.goto(process.env.FOREST_QA_URL+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded'});
  await page.locator('#game[data-ready=true]').waitFor();await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-cinema=done][data-at=forest-sacred-observe][data-forest-forester-ready=true]').waitFor();
  await page.keyboard.press('e');await page.locator('#story:not([hidden])').waitFor();
  const game=page.locator('#game');for(let i=0;i<10;i++){
   if(await game.getAttribute('data-forest-story-vision')==='flower-contract')break;
   await page.keyboard.press('e');await page.waitForTimeout(450);
  }
  await page.locator('#game[data-forest-story-vision=flower-contract]').waitFor();
  // Hold is intentional; it is still visible without requiring snapshot timing.
  await page.waitForTimeout(3000);await page.screenshot({path:'test-results/forest-ritual-actual-'+width+'.png',timeout:120000});
  assert.deepEqual(errors,[]);console.log(width,height,'actual ritual with permanent page seal, no shader/page errors');await ctx.close();
 }
}finally{await browser.close();}
