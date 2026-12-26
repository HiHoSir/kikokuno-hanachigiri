import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
fs.mkdirSync('test-results',{recursive:true});
async function checkEngine(name,engine){
 const browser=await engine.launch(),ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage();
 const errors=[],loaded=new Set();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.ok()&&/opponents\/(mischief-frog-cel|frog-(left|right|back))\.webp/.test(r.url()))loaded.add(new URL(r.url()).pathname.split('/').at(-1));});
 try{
  try{await page.goto(base+'game/index.html?debug=1&enemy=frog&rank=1&roll=hit&qa=1&sprites=1&graphics=balanced');}
  catch(e){if(name==='webkit'&&/page.goto: Page crashed/.test(String(e)))e.retryableStartupCrash=true;throw e;}
  await page.locator('#debug-launch-button').waitFor({timeout:90000});
  await page.locator('#debug-launch-button').click();
  const game=page.locator('#game');
  await page.locator('#game[data-encounter-state=ready][data-foe-view]').waitFor({timeout:90000});
  assert.equal(loaded.size,4,'all direction images loaded before the encounter');
  for(const [w,h,orientation] of [[393,852,'portrait'],[852,393,'landscape']]){
   await page.setViewportSize({width:w,height:h});
   await page.waitForFunction(({w,h})=>{const g=document.querySelector('#game'),v=document.querySelector('#view'),c=JSON.parse(g.dataset.battleCamera||'null');return v.clientWidth===w&&v.clientHeight===h&&c&&Math.abs(c.aspect-w/h)<.001&&g.dataset.encounterState==='ready';},{w,h},{timeout:90000});
   await page.locator('[data-move=attack]').click();
   await page.locator('#game[data-battle-shot=wide][data-foe-view]').waitFor({timeout:90000});
   const view=await game.getAttribute('data-foe-view');
   assert.ok(['front','left','right','back'].includes(view),'real view selected from camera position');
   await page.screenshot({path:'test-results/'+name+'-frog-facing-'+orientation+'-'+view+'.png'});
   console.log(name+' frog '+orientation+' view: '+view);
   if(w<h){
    // Restart from the isolated debug arena rather than changing save data.
    await page.goto(base+'game/index.html?debug=1&enemy=frog&rank=1&roll=hit&qa=1&sprites=1&graphics=balanced');
    await page.locator('#debug-launch-button').waitFor({timeout:90000});await page.locator('#debug-launch-button').click();
    await page.locator('#game[data-encounter-state=ready][data-foe-view]').waitFor({timeout:90000});
   }
  }
  // Validate real decoded WebP assets for the entire roster (including the
  // two approved prototype front images), independent of the running battle.
  const verified=await page.evaluate(async()=>{
   const {prepareEncounterActor,createEncounterActor,enemySpriteSpec}=await import('./opening-encounter-actor.mjs?v=enemyFacingAll1-rosterQA');
   const ids=['frog','crab','mouse','susuki','tanuki','kodama','nurikabe','moguri','kawahime','mirrorSpirit','stonePrincess','windWoman'];
   const checked=[];
   for(const id of ids){
    const bank=await prepareEncounterActor(id),spec=enemySpriteSpec(id);
    if(!bank.front||!bank.left||!bank.right||!bank.back)throw Error('direction bank unavailable: '+id);
    const a=createEncounterActor(id,bank),s=a.root.children[1];
    a.faceOpponent({x:0,z:4});
    for(const [view,x,z] of [['front',0,4],['left',4,0],['back',0,-4],['right',-4,0]]){
     const im=bank[view].image;
     if(!im.complete||!im.naturalWidth||!im.naturalHeight||im.naturalWidth/im.naturalHeight>spec.aspect+.001)throw Error('invalid frame '+id+' '+view);
     if(a.updateView({x,z})!==view||s.material.map!==bank[view]||s.scale.y!==spec.height||s.center.y!==1-spec.anchor[1])throw Error('wrong view or scale '+id+' '+view);
    }
    a.dispose();checked.push(id);
   }
   await prepareEncounterActor('guardian');
   return checked;
  });
  assert.equal(verified.length,12);
  console.log(name+' decoded all 48 direction images');
  assert.deepEqual(errors,[]);
 }finally{await ctx.close();await browser.close();}
}

// The software WebKit runner occasionally loses its first newly launched page
// before the game is ready. Re-run the entire engine test once in a fresh
// process; never retry a crash after startup or skip any battle assertion.
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 try{await checkEngine(name,engine);}
 catch(e){if(!e.retryableStartupCrash)throw e;console.warn(name+' startup page crashed; retrying complete test with a fresh browser');await new Promise(r=>setTimeout(r,2000));await checkEngine(name,engine);}
}
