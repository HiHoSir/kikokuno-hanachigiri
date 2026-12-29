import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const name=process.env.MIRROR_ENGINE||'chromium',engine=name==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:41723/';
const launch={};
if(process.env.LOCAL_CHROMIUM==='1'){
 const {default:binary}=await import('@sparticuz/chromium');Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});
}
const browser=await engine.launch(launch);await fs.mkdir('test-results',{recursive:true});
try{
 for(const cpu of name==='chromium'?[false,true]:[false]){
  const tag=cpu?'cpu':'normal',viewport=cpu?{width:393,height:852}:{width:852,height:393};
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference'});
  if(cpu)await ctx.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return ['webgl','webgl2','experimental-webgl'].includes(type)?null:orig.call(this,type,...args);};});
  try{
   const page=await ctx.newPage(),errors=[],loaded=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.ok()&&r.url().includes('/mirror-spirit-face.webp'))loaded.push(r.url());});
   await page.goto(base+'game/qa.html?debug=1&enemy=mirrorSpirit&rank=12&roll=hit&foeArt=spell&qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
   const g=page.locator('#game');await page.locator('#debug-launch-button').waitFor({timeout:120000});
   await page.locator('#debug-launch-button').tap({timeout:90000});
   await page.locator('#game[data-encounter-state=ready][data-enemy-actors]').waitFor({timeout:120000});
   const state=JSON.parse(await g.getAttribute('data-enemy-actors'));
   assert.ok(loaded.length>0,'approved reflection loaded');assert.ok(state.some(a=>a.kind==='mirrorSpirit'&&a.model==='mirrorSpirit'),JSON.stringify(state));
   if(cpu)assert.equal(await g.getAttribute('data-renderer'),'cpu3d');
   await page.locator('[data-move=guard]:not([hidden])').first().tap({timeout:90000});
   await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.enemyActors||'[]').some(a=>a.kind==='mirrorSpirit'&&a.model==='mirrorSpirit'&&a.visible&&a.pose==='attack'),{},{timeout:120000});
   await page.screenshot({path:'test-results/'+name+'-mirror-spirit-'+tag+'.png'});
   assert.deepEqual(errors,[]);console.log(name,tag,await g.getAttribute('data-renderer'),'3D mirror cast, verified texture',state);
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
