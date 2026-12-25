import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
fs.mkdirSync('test-results',{recursive:true});
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  // Use an isolated ordinary suspend save on the accessible western promontory.
  await page.addInitScript(()=>localStorage.setItem('hanachigiri:story:suspend',JSON.stringify({version:1,zone:'world',x:-8.62,z:3.12,face:[-1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true})));
  await page.goto(base+'game/index.html?qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:90000});
  await page.locator('#opening-resume').tap();
  await page.locator('#game[data-zone=world][data-world-markers="inspect-mark-wind-stone"][data-at="wind-stone"]').waitFor({timeout:90000});
  await page.screenshot({path:'test-results/'+name+'-vista-marker-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await page.locator('#pad').waitFor();
  await page.locator('#game[data-world-markers="inspect-mark-wind-stone"]').waitFor();
  await page.screenshot({path:'test-results/'+name+'-vista-marker-landscape.png'});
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
 }finally{await context.close();await browser.close();}
}
