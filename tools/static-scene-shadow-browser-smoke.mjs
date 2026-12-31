import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint,locations} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {BRIDGE_VILLAGE} from '../game/wind-village-layout.mjs';
import {EAST_PORT} from '../game/east-port-layout.mjs';
import {FOREST_LOCAL_POINTS,FOREST_LOCAL_GATES} from '../game/forest-dungeon-layout.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
const engine=process.env.SHADOW_ENGINE==='webkit'?'webkit':'chromium';
const binary=process.env.LOCAL_CHROMIUM==='1'?(await import('@sparticuz/chromium')).default:null;
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'?{...(binary?{executablePath:await binary.executablePath()}:process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:[...(binary?binary.args:[]),'--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {});
const base=(process.env.SHADOW_QA_URL??'http://127.0.0.1:8899/game/').replace(/\/$/,'')+'/';
fs.mkdirSync('test-results',{recursive:true});
const cases=[['bridge-village',BRIDGE_VILLAGE.plaza],['east-port',EAST_PORT.plaza],['woodwork-village',{x:0,z:0}],['forest-dungeon',FOREST_LOCAL_POINTS.dense],['forest-sanctum',FOREST_LOCAL_POINTS.contract],['world',toContinuousWorld({x:FOREST_LOCAL_GATES[0]?.field?.x??186,z:FOREST_LOCAL_GATES[0]?.field?.z??125})],...locations.filter(([z])=>['field','valley','lake','earth','clay','island','tenyo','earthland','windfield'].includes(z))];
try{
 for(const [zone,p] of cases){
  if(process.env.SHADOW_CASE&&!process.env.SHADOW_CASE.split(',').includes(zone))continue;
  const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
  const state=checkpoint(zone,p,2);state.windFlags=31;state.handled.push('wind-tengu');state.innerVesselDock='forest';const bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
  await ctx.addInitScript(b=>{for(const [k,v] of Object.entries(b))localStorage.setItem(k,v);},bytes);
  try{
   console.log(zone,'load');await page.goto(base+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
   await page.locator('#game[data-ready=true]').waitFor({timeout:120000});console.log(zone,'ready');
   await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
   const game=page.locator('#game[data-cinema=done][data-zone='+zone+']');await game.waitFor({timeout:120000});console.log(zone,'resumed');
   await page.waitForFunction(zone=>{try{const d=JSON.parse(document.querySelector('#game').dataset.localShadow);return d.area===zone&&d.map&&d.matrixValid&&d.casters>0&&d.receivers>0&&d.mapSize<=1024;}catch{return false}},zone,{timeout:90000});
   await page.waitForTimeout(750);
   const first=JSON.parse(await game.getAttribute('data-local-shadow'));
   if(zone==='clay')assert.equal(first.terrainMask,null,'torch-lit caves do not use terrain horizon');
   else{assert.ok(first.terrainSources>0,zone+' actual terrain must participate by default');assert.ok(first.terrainMask?.updates>=1&&first.terrainMask.estimatedBytes<=25000,zone+' bounded horizon mask');}
   await page.screenshot({path:'test-results/'+engine+'-static-shadow-'+zone+'-landscape.png',timeout:90000});
   await page.setViewportSize({width:393,height:852});await page.waitForTimeout(750);
   const second=JSON.parse(await game.getAttribute('data-local-shadow'));assert.equal(second.updates,first.updates,zone+' idle/rotation should not re-render shadow');assert.ok(second.map&&second.matrixValid);if(first.terrainMask)assert.equal(second.terrainMask.updates,first.terrainMask.updates,zone+' idle/rotation terrain mask');
   assert.deepEqual(errors,[],zone+' shader errors');
   await page.screenshot({path:'test-results/'+engine+'-static-shadow-'+zone+'-portrait.png',timeout:90000});
   console.log(zone,JSON.stringify(first),'both orientations');
  }catch(e){console.error(zone,errors,e);await page.screenshot({path:'test-results/'+engine+'-static-shadow-'+zone+'-failure.png'}).catch(()=>{});throw e;}
  finally{await ctx.close();}
 }
}finally{await browser.close();}
