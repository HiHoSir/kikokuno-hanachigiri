import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {FOREST_LOCAL_POINTS} from '../game/forest-dungeon-layout.mjs';
import {FOREST_WOODCUTTER_MARKER} from '../game/forest-dungeon-story.mjs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const url=process.env.FOREST_QA_URL,errors=[];fs.mkdirSync('test-results',{recursive:true});
const key=saveKey('suspend',1);
try{for(const c of ['woodcutter','contract']){
 if(process.env.CONTRACT_CASE&&c!==process.env.CONTRACT_CASE)continue;
 console.log(c,'start');
 const p=c==='woodcutter'?{x:FOREST_WOODCUTTER_MARKER.x,z:FOREST_WOODCUTTER_MARKER.z+1.1}:FOREST_LOCAL_POINTS.contract;
 const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage();page.setDefaultTimeout(150000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
 const state=checkpoint('forest-sanctum',p,2),bytes={};state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu','woodwork-intro','forest-dense-seen','forest-gap-seen','forest-history-seen','forest-anger-quelled');if(c==='contract')state.handled.push('forest-woodcutter-agreed','forest-boundary-renewed');assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
 await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);await page.goto(url+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded'});await page.locator('#game[data-ready=true]').waitFor();await page.locator('#opening-resume:not([disabled])').tap({force:true});const game=page.locator('#game[data-zone=forest-sanctum][data-cinema=done]');await game.waitFor();await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;try{return d.forestForesterReady==='true'&&JSON.parse(d.partyShirotae).ready;}catch{return false;}});
 console.log(c,'ready');
 const story=page.locator('#story'),deadline=Date.now()+150000,lines=[];
 // A restored save at either milestone now continues automatically through
 // all remaining ritual pages; no movement or initial interaction is needed.
 for(;;){
  if(await game.evaluate(e=>(e.dataset.questInstruments??'').includes('forest-xylophone')&&!e.dataset.forestSequence&&document.querySelector('#story').hidden))break;
  assert.ok(Date.now()<deadline,'automatic reconciliation did not finish');
  if(await story.isVisible()){const line=await page.locator('#line').textContent();if(lines.at(-1)!==line)lines.push(line);await page.keyboard.press('e');}
  else assert.equal(await page.locator('#hero-status-button').isDisabled(),true);
  await page.waitForTimeout(400);
 }
 console.log(c,'lines',lines);
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.forestAtmosphere).amount===0);
 assert.ok((await game.getAttribute('data-quest-instruments')).includes('forest-xylophone'));
 await page.screenshot({path:'test-results/forest-contract-'+c+'-restored.png'});
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await page.locator('#opening-resume:not([disabled])').waitFor();
 const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));for(const flag of ['forest-anger-quelled','forest-woodcutter-agreed','forest-boundary-renewed','forest-contract'])assert.equal(saved.handled.filter(id=>id===flag).length,1,flag);assert.deepEqual(errors,[]);console.log(c,'save verified');await ctx.close();
}}finally{await browser.close();}
