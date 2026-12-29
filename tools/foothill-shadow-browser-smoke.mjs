import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.WALK_QA_URL??'http://127.0.0.1:8785/game/';
const launch={};
if(process.env.LOCAL_CHROMIUM==='1'){const {default:binary}=await import('@sparticuz/chromium');Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});}
const browser=await driver.launch(launch);fs.mkdirSync('test-results',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},checkpoint('field',{x:-6,z:6.03},1)));
 await ctx.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
 await page.goto(base+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
 await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
 assert.equal(await page.locator('html').getAttribute('data-release-mode'),null,'test source entry enables frame probe');
 await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
 const game=page.locator('#game[data-zone=field][data-cinema=done]');
 await game.waitFor({timeout:90000});
 await page.waitForFunction(()=>{try{const d=JSON.parse(document.querySelector('#game').dataset.localShadow);return d.area==='field'&&d.map&&d.matrixValid&&d.casters>0&&d.receivers>0&&d.mapSize===1024;}catch{return false}},{},{timeout:90000});
 const first=JSON.parse(await game.getAttribute('data-local-shadow'));
 for(const viewport of [{width:393,height:852},{width:852,height:393}]){
  await page.setViewportSize(viewport);await page.waitForTimeout(650);
  const q=JSON.parse(await game.getAttribute('data-local-shadow'));
  assert.equal(q.updates,first.updates,'idle and orientation changes reuse the static foothill shadow map');
  assert.ok(q.map&&q.matrixValid);
  await page.screenshot({path:'test-results/'+engine+'-foothill-shadow-'+viewport.width+'.png',timeout:90000});
 }
 assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
 console.log(engine,'foothill shadows in both orientations',first.casters,'casters,',first.receivers,'receivers; static map cached');
 await ctx.close();
}finally{await browser.close();}
