import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {FOREST_LOCAL_POINTS as P} from '../game/forest-dungeon-layout.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
const name=process.env.SHADOW_ENGINE==='webkit'?'webkit':'chromium',engine=name==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const moving=process.env.FOREST_MOTION==='1';
const url=process.env.FOREST_QA_URL??'http://127.0.0.1:8911/game/';fs.mkdirSync('test-results',{recursive:true});
const cases=[['sanctum','forest-sanctum',P.contract],['dense','forest-dungeon',P.dense],['gap','forest-dungeon',P.gap],['world','world',toContinuousWorld({x:283,z:72})],['woodwork','woodwork-village',{x:0,z:0}],['other-island','world',{x:17,z:-7}]];
try{for(const [id,zone,p] of cases){if(process.env.FOREST_CASE&&!process.env.FOREST_CASE.split(',').includes(id))continue;
 for(const restored of [false,true]){
  if(process.env.FOREST_STATE&&process.env.FOREST_STATE!==(restored?'restored':'corrupted'))continue;
  console.log(id,restored?'restored':'corrupted','start');
  const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:moving?'no-preference':'reduce'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
  const state=checkpoint(zone,p,2),bytes={};state.windFlags=31;state.handled.push('wind-tengu');state.innerVesselDock='forest';if(restored)state.handled.push('woodwork-intro','forest-dense-seen','forest-gap-seen','forest-history-seen','forest-anger-quelled','forest-woodcutter-agreed','forest-boundary-renewed','forest-contract');assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);
  await page.goto(url+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});await page.locator('#game[data-ready=true]').waitFor({timeout:150000});await page.locator('#opening-resume:not([disabled])').tap({force:true,timeout:120000});const game=page.locator('#game[data-zone='+zone+'][data-cinema=done]');await game.waitFor({timeout:120000});
  await page.waitForFunction(()=>{try{return JSON.parse(document.querySelector('#game').dataset.forestAtmosphere).sites>0;}catch{return false;}},{},{timeout:120000});
  await page.waitForFunction(()=>{try{return JSON.parse(document.querySelector('#game').dataset.partyShirotae).ready===true;}catch{return false;}},{},{timeout:120000});
  const a=JSON.parse(await game.getAttribute('data-forest-atmosphere'));assert.equal(a.opacity,restored?0:1);if(restored||id==='other-island')assert.equal(a.amount,0);else assert.ok(a.amount>.3);
  assert.deepEqual(errors,[]);const key=`${name}-forest-miasma-${id}-${restored?'restored':'corrupted'}`;
  await page.screenshot({path:'test-results/'+key+'.png',timeout:150000});
  if(moving&&!restored){let time=JSON.parse(await game.getAttribute('data-forest-atmosphere')).time;assert(a.plumes>=4);for(let i=1;i<=2;i++){
   await page.waitForFunction(t=>JSON.parse(document.querySelector('#game').dataset.forestAtmosphere).time>=t+1.7,time,{timeout:120000});
   const b=JSON.parse(await game.getAttribute('data-forest-atmosphere'));assert.ok(b.time>time&&b.plumes===a.plumes);assert.equal(b.surfaceShade,a.surfaceShade);time=b.time;
   await page.screenshot({path:'test-results/'+key+'-motion-'+i+'.png',timeout:150000});
  }}else if(!moving)assert.equal(a.time,0);
  await page.setViewportSize({width:393,height:852});await page.waitForTimeout(700);await page.screenshot({path:'test-results/'+key+'-portrait.png',timeout:150000});assert.deepEqual(errors,[]);console.log(key,JSON.stringify(a));await ctx.close();
 }
}}finally{await browser.close();}
