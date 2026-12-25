import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
fs.mkdirSync('test-results',{recursive:true});
async function fieldCamera(page,fov,distance,aspect){
 await page.waitForFunction(({fov,distance,aspect})=>{
  const g=document.querySelector('#game'),c=JSON.parse(g.dataset.fieldCamera||'null');
  return c?.fov===fov&&Math.abs(c.aspect-aspect)<.001&&Math.abs(Math.hypot(c.eye[0]-Number(g.dataset.x),c.eye[2]-Number(g.dataset.z))-distance)<.05;
 },{fov,distance,aspect},{timeout:90000});
}
// Test-only WebGL submission counts, not a claim about GPU time or iPhone FPS.
// Measure the previous and new camera in the same scene at the same resolution.
async function submissionSample(page){
 return page.evaluate(async()=>{
  const count=window.__worldDrawCounter;
  if(!count||document.querySelector('#game').dataset.renderer!=='webgl2')return null;
  const samples=[];
  let before={...count};
  for(let i=0;i<12;i++){
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const calls=count.calls-before.calls,indices=count.indices-before.indices;
   if(i>2&&calls>0)samples.push({calls,indices});
   before={...count};
  }
  const median=key=>samples.map(s=>s[key]).sort((a,b)=>a-b)[Math.floor(samples.length/2)];
  return samples.length?{calls:median('calls'),submittedIndices:median('indices'),frames:samples.length}:null;
 });
}
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>{errors.push(error.message);console.error(name+' vista page error:',error.stack||error.message);});
 page.on('crash',()=>console.error(name+' vista page crashed'));
 page.on('console',message=>{if(message.type()==='error')console.error(name+' vista console:',message.text().slice(0,1200));});
 const snapshot=()=>page.evaluate(()=>({game:{...document.querySelector('#game')?.dataset},resumeDisabled:document.querySelector('#opening-resume')?.disabled,openingHidden:document.querySelector('#opening')?.hidden,storyHidden:document.querySelector('#story')?.hidden,resumeEvents:window.__vistaResumeEvents??[]}));
 try{
  // Use an isolated ordinary suspend save on the accessible western promontory.
  await page.addInitScript(()=>localStorage.setItem('hanachigiri:story:suspend',JSON.stringify({version:1,zone:'world',x:-8.62,z:3.12,face:[-1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true})));
  if(name==='chromium'){
   await page.addInitScript(()=>{
    const proto=globalThis.WebGL2RenderingContext?.prototype;
    if(!proto)return;
    window.__worldDrawCounter={calls:0,indices:0};
    for(const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const original=proto[method];
     if(!original)continue;
     proto[method]=function(...args){
      const elements=method.startsWith('drawElements'),count=args[elements?1:2]||0,instances=method.endsWith('Instanced')?(args[elements?4:3]||0):1;
      window.__worldDrawCounter.calls++;
      window.__worldDrawCounter.indices+=count*instances;
      return original.apply(this,args);
     };
    }
   });
   // Old camera is enabled only by this intercepted test module, not a
   // runtime setting or a new map-specific camera in the shipped game.
   await page.route('**/game/overland.mjs?v=fieldFocus2',async route=>{
    const response=await route.fetch(),body=await response.text();
    await route.fulfill({response,body:body.replace('export function lookOverland(p,y,aspect){','export function lookOverland(p,y,aspect){if(globalThis.__qaOriginalField)return overlandBattleBasePose(p,y,aspect);')});
   });
  }
  await page.goto(base+'game/index.html?qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:90000});
  await page.evaluate(()=>{window.__vistaResumeEvents=[];const e=document.querySelector('#opening-resume');for(const type of ['pointerdown','pointerup','touchstart','touchend','click'])e.addEventListener(type,event=>window.__vistaResumeEvents.push({type:event.type,at:performance.now()}),{capture:true,passive:true});});
  console.log(name+' vista before resume:',JSON.stringify(await snapshot()));
  await page.locator('#opening-resume:not([disabled])').tap();
  console.log(name+' vista after resume:',JSON.stringify(await snapshot()));
  await page.locator('#game[data-zone=world][data-world-markers="inspect-mark-wind-stone"][data-at="wind-stone"]').waitFor({timeout:90000});
  await fieldCamera(page,72,15,393/852);
  await page.waitForFunction(()=>Number(document.querySelector('#game').dataset.worldDrawn)>3,{},{timeout:90000});
  await page.screenshot({path:'test-results/'+name+'-vista-marker-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await page.locator('#pad').waitFor();
  await page.locator('#game[data-world-markers="inspect-mark-wind-stone"]').waitFor();
  await fieldCamera(page,72,15,852/393);
  await page.screenshot({path:'test-results/'+name+'-vista-marker-landscape.png'});
  if(name==='chromium'){
   const closer=await submissionSample(page);
   if(closer){
    await page.evaluate(()=>{window.__qaOriginalField=true;});
    await fieldCamera(page,70,20,852/393);
    const previous=await submissionSample(page);
    await page.screenshot({path:'test-results/'+name+'-field-previous-camera.png'});
    await page.evaluate(()=>{window.__qaOriginalField=false;});
    await fieldCamera(page,72,15,852/393);
    console.log('Field camera submissions (same scene, desktop Chromium):',JSON.stringify({previous,closer}));
   }
  }
  const canvas=page.locator('#view');
  const position=await canvas.evaluate(e=>{
   const b=e.getBoundingClientRect();
   for(const [x,y] of [[.75,.22],[.45,.22],[.85,.62],[.2,.25],[.5,.5]])
    if(document.elementFromPoint(b.left+b.width*x,b.top+b.height*y)===e)return {x:b.width*x,y:b.height*y};
   throw Error('No uncovered canvas');
  });
  await canvas.tap({position,timeout:90000});
  await page.locator('#story:not([hidden])').waitFor();
  await page.locator('#game[data-world-markers=""]').waitFor();
  await page.locator('#line').tap();
  await page.locator('#game[data-vista=hanagasumino]').waitFor({timeout:90000});
  assert.equal(await page.locator('#story').getAttribute('data-placement'),'bottom','the island itself must not be behind the dialogue box');
  await page.screenshot({path:'test-results/'+name+'-flower-mist-island.png'});
  assert.deepEqual(errors,[]);
  console.log(name+' world viewpoint: near marker -> faced canvas tap -> original island cut');
 }catch(error){
  try{const state=await snapshot();console.error(name+' vista state:',JSON.stringify(state),JSON.stringify(errors));fs.writeFileSync('test-results/'+name+'-vista-failure.json',JSON.stringify({state,errors},null,2));await page.screenshot({path:'test-results/'+name+'-vista-failure.png',timeout:15000});}catch(probeError){console.error(name+' vista diagnostic failed:',String(probeError));}
  throw error;
 }finally{await context.close();await browser.close();}
}

