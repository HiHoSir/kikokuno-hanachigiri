import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:8765/';
const engines=process.env.HUMAN_ENGINE==='chromium'?[['chromium',chromium]]:process.env.HUMAN_ENGINE==='webkit'?[['webkit',webkit]]:[['chromium',chromium],['webkit',webkit]];
const ids=process.env.HUMAN_ONE?[process.env.HUMAN_ONE]:['windWoman','kawahime','stonePrincess'];
await fs.mkdir('test-results',{recursive:true});
for(const [name,engine] of engines){
 const browser=await engine.launch(name==='chromium'&&process.env.HUMAN_CHROMIUM?{executablePath:process.env.HUMAN_CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 try{
  for(const id of ids) {
   const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference'});
   const page=await ctx.newPage(),errors=[],loaded=new Set();
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.ok()&&r.url().endsWith('/'+id+'.glb'))loaded.add(id)});
   const entry=process.env.MAP_TEST_ENTRY||'game/qa.html';
   const second=id==='windWoman'?'&second=weasel&party=1':'';
   const g=page.locator('#game');
   for(const [w,h,tag] of [[852,393,'landscape'],[393,852,'portrait']]){
    await page.setViewportSize({width:w,height:h});
    await page.goto(base+entry+'?debug=1&enemy='+id+'&rank=12&roll=hit&foeArt=spell&qa=1&graphics=balanced'+second);
    await page.locator('#debug-launch-button').waitFor({timeout:90000});
    await page.locator('#debug-launch-button').click();
    await page.locator('#game[data-encounter-state=ready][data-enemy-actors]').waitFor({timeout:90000});
    const state=JSON.parse(await g.getAttribute('data-enemy-actors'));
    assert.ok(loaded.has(id),id);assert.ok(state.some(a=>a.kind===id&&a.model===id),JSON.stringify(state));assert.deepEqual(errors,[]);
    // Command selection uses the existing hero cut, which intentionally hides opponents.
    // Wait for the actual opponent shot in the guard/casting sequence.
    await page.locator('[data-move=guard]:not([hidden])').first().tap({timeout:90000});
    if(id==='windWoman')await page.locator('[data-move=guard]:not([hidden])').first().tap({timeout:90000});
    await page.waitForFunction(id=>JSON.parse(document.querySelector('#game').dataset.enemyActors||'[]').some(a=>a.kind===id&&a.model===id&&a.visible&&a.pose==='attack'),id,{timeout:90000});
    await page.screenshot({path:'test-results/'+name+'-'+id+'-'+tag+'.png'});
    assert.deepEqual(errors,[]);
    console.log(name,id,tag,'GLB cast',state);
   }
   await ctx.close();
  }
 }finally{await browser.close();}
}
