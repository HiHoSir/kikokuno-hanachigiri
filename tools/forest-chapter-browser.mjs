// QA-only fixture starts immediately before forest confrontation; battle and
// all subsequent story, boundary and restoration flags use normal live UI.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {FOREST_LOCAL_POINTS} from '../game/forest-dungeon-layout.mjs';
import {FOREST_WOODCUTTER_MARKER,FOREST_BOUNDARY_MARKER,FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG} from '../game/forest-dungeon-story.mjs';
import {debugHeart} from '../game/debug-battle.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth,shirotaeHeartToAdvance} from '../game/shirotae-growth.mjs';
import {equipmentEmpty,grantEquipment,selectEquipment,GEAR_GOODS} from '../game/equipment.mjs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base=process.env.FOREST_QA_URL,errors=[];fs.mkdirSync('test-results',{recursive:true});
const key=saveKey('suspend',1);
const observedVisions=new Set();
const shot=(page,name)=>page.screenshot({path:'test-results/forest-chapter-'+name+'.png',timeout:150000});
const str=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(x=>x.remove());return c.textContent;});
const move=(page,id)=>page.locator('[data-move="'+id+'"]:not([hidden])').tap();
async function pages(page,name){
 const story=page.locator('#story');await story.waitFor();
 let prior='',unchanged=0;
 for(let i=0;i<50&&await story.isVisible();i++){
  const text=await str(page.locator('#line'));
  if(text!==prior){console.log(name,i,text);prior=text;unchanged=0;}else unchanged++;
  const vision=await page.locator('#game').getAttribute('data-forest-story-vision');
  if(vision)observedVisions.add(vision);
  if(vision&&unchanged===0){await page.waitForTimeout(750);await shot(page,name+'-'+vision);if(vision==='flower-contract'){await page.setViewportSize({width:393,height:852});await page.waitForTimeout(600);await shot(page,name+'-flower-contract-portrait');await page.setViewportSize({width:852,height:393});}}
  await page.waitForTimeout(350);await page.keyboard.press('e');await page.waitForTimeout(400);
 }
 await story.waitFor({state:'hidden'});
}
async function walkTo(page,target,tolerance=.35){
 const held=new Set(),until=Date.now()+90000;const game=page.locator('#game');
 try{
  for(;;){
   const q=await game.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,yaw:+e.dataset.yaw,at:e.dataset.at}));
   const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
   if(d<tolerance){console.log('walked to',q,'target',target);return q;}if(Date.now()>until)throw Error('walk blocked '+JSON.stringify({q,target}));
   const side=(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))/d,down=(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw))/d,next=new Set();
   if(Math.abs(side)>.35)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.35)next.add(down>0?'ArrowDown':'ArrowUp');
   for(const k of held)if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}for(const k of next)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}
   await page.waitForTimeout(100);
  }
 }finally{for(const k of held)await page.keyboard.up(k);}
}
async function save(page){
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await page.locator('#opening-resume:not([disabled])').waitFor();
 return JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));
}
const mode=process.env.CHAPTER_CASE??'boss';
const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
const page=await ctx.newPage();page.setDefaultTimeout(150000);page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message);});page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
const forester={x:-6.3,z:-1.3},state=checkpoint(mode==='testimony'?'woodwork-village':'forest-sanctum',mode==='testimony'?{x:forester.x,z:forester.z+1.1}:mode==='contract'?{x:-5.5,z:2.6}:FOREST_LOCAL_POINTS.contract,2);
state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu','woodwork-intro',...FOREST_DISCOVERY_IDS);
if(mode!=='testimony')state.handled.push(FOREST_TESTIMONY_FLAG);
if(['aftermath','contract'].includes(mode))state.handled.push('forest-anger-quelled');
if(mode==='contract')state.handled.push('forest-woodcutter-agreed','forest-boundary-renewed');
state.heart=debugHeart(20);
let wh=0;for(let r=1;r<20;r++)wh+=shirotaeHeartToAdvance(r);
state.shirotaeProgress={heart:wh,hp:shirotaeGrowth(wh).hp,mp:shirotaeGrowth(wh).mp};
state.combatVitals={hp:heroGrowth(state.heart).hp,mp:heroGrowth(state.heart).mp,items:0,inventory:{bag:{},held:{hizuki:{medicine:4,spiritWater:2},shirotae:{medicine:4,spiritWater:2},ainagi:{}}}};
state.equipment=equipmentEmpty();
for(const [id,actor] of [['greatTachi','hizuki'],['steelArmor','hizuki'],['steelHands','hizuki'],['leatherTabi','hizuki'],['goldPaper','shirotae'],['silkMiko','shirotae'],['wovenBrace','shirotae']]){
 state.equipment=grantEquipment(state.equipment,id);assert.ok(state.equipment,id);
 state.equipment=selectEquipment(state.equipment,GEAR_GOODS.find(g=>g.id===id).slot,id,actor);
}
state.lastInn='woodwork-inn';
const bytes={};assert.ok(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
try{
 await ctx.addInitScript(b=>{for(const [k,v]of Object.entries(b))localStorage.setItem(k,v);},bytes);
 await page.goto(base+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded'});
 await page.locator('#game[data-ready=true]').waitFor();await page.locator('#opening-resume:not([disabled])').tap();
 const game=page.locator('#game[data-cinema=done]');await game.waitFor();await page.locator('#game[data-hero="3d"]').waitFor();console.log('loaded',await game.evaluate(e=>({zone:e.dataset.zone,party:e.dataset.partyShirotae,hero:e.dataset.hero,at:e.dataset.at,cinema:e.dataset.cinema})));await page.waitForFunction(()=>{try{return JSON.parse(document.querySelector('#game').dataset.partyShirotae).ready;}catch{return false;}},{},{timeout:30000});
 console.log(mode,'ready');if(mode==='boss'||mode==='testimony'){await page.keyboard.press('e');await pages(page,mode==='boss'?'confront':'testimony');}
 if(mode==='testimony'){
  const saved=await save(page);assert.ok(saved.handled.includes(FOREST_TESTIMONY_FLAG));assert.ok(!saved.handled.includes('forest-anger-quelled'));assert.deepEqual(errors,[]);console.log('testimony flag verified');
 }else{
  if(mode==='boss'){await page.locator('#game[data-encounter-state=ready]').waitFor();
  console.log('boss ready',await game.getAttribute('data-enemy-actors'));assert.ok((await game.getAttribute('data-enemy-actors')).includes('forestWrath'));
  await page.setViewportSize({width:393,height:852});await shot(page,'boss-ready-portrait');await page.setViewportSize({width:852,height:393});
  const ready=page.locator('#game[data-encounter-state=ready]');
  const data=()=>game.evaluate(e=>JSON.parse(e.dataset.partyBattle));
  for(let round=0;round<16;round++){
   if(await page.locator('#game[data-encounter-state=win]').isVisible())break;
   await ready.waitFor();let p=await data();
   if(round===0)await move(page,'guard');
   else if(p.hp<80){await move(page,'items');await move(page,'medicine');if(await page.locator('[data-move=targetHizuki]:not([hidden])').isVisible())await move(page,'targetHizuki');}
   else if(await page.locator('[data-move=attack]:not([hidden])').isVisible())await move(page,'attack');
   if(await page.locator('#game[data-encounter-state=ready]').isVisible()&&(await data()).picker==='white'){
    p=await data();if(p.white<65){await move(page,'items');await move(page,'medicine');if(await page.locator('[data-move=targetShirotae]:not([hidden])').isVisible())await move(page,'targetShirotae');}
    else{await move(page,'spells');if(round===0){const before=p.whiteMP;assert.match(await str(page.locator('[data-move=whiteFire]')),/火の術.*12/);await move(page,'whiteFire');await page.waitForFunction(mp=>{const d=document.querySelector('#game').dataset;return Number(d.encounterHP)===318&&JSON.parse(d.partyBattle).whiteMP===mp-12;},before);console.log('white fire technique verified: 87 damage, 12 MP');}else await move(page,p.whiteMP>=17?'whiteFire':'flowerBlade');}
   }
   if(round===0){await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.enemyActors??'[]').some(e=>e.kind==='forestWrath'&&e.visible),{},{timeout:30000});await shot(page,'boss-active-landscape');}
   await page.waitForFunction(t=>{const e=document.querySelector('#game').dataset;return e.encounterState==='win'||e.encounterState==='lose'||e.encounterState==='ready'&&JSON.parse(e.partyBattle).turn>t;},p.turn);
   const result=await game.getAttribute('data-encounter-state');console.log('round',round,result,await data());
   assert.notEqual(result,'lose');
  }
  await page.locator('#game[data-encounter-state=win]').waitFor();await shot(page,'victory');
  for(let attempts=0;attempts<12&&await page.locator('#game[data-encounter-state=win]').count();attempts++){await page.waitForTimeout(500);if(await page.locator('#game[data-encounter-state=win]').count())await page.locator('[data-move=close]:not([hidden]):enabled').tap();}
  await pages(page,'aftermath');console.log('boss victory & aftermath');}
  // The victory and old intermediate save now chain the three remaining
  // beats automatically. Never give movement input or interact with markers.
  const deadline=Date.now()+360000;
  for(;;){
   const done=await game.evaluate(e=>(e.dataset.questInstruments??'').includes('forest-xylophone')&&!e.dataset.forestSequence&&document.querySelector('#story').hidden);
   if(done)break;
   assert.ok(Date.now()<deadline,'automatic reconciliation did not finish');
   if(await page.locator('#story').isVisible())await pages(page,await game.getAttribute('data-forest-sequence')??'reward');
   else {await page.waitForFunction(()=>document.querySelector('#hero-status-button').disabled||!document.querySelector('#story').hidden||(document.querySelector('#game').dataset.questInstruments??'').includes('forest-xylophone'),{},{timeout:30000});await page.waitForTimeout(300);}
  }
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.forestAtmosphere).amount===0);
  assert.ok((await game.getAttribute('data-quest-instruments')).includes('forest-xylophone'));await shot(page,'restored');assert.ok(observedVisions.has('forest-awakening'),'first awakening cue');
  const saved=await save(page);for(const flag of ['forest-anger-quelled','forest-woodcutter-agreed','forest-boundary-renewed','forest-contract'])assert.ok(saved.handled.includes(flag),flag);
  console.log('all actual chapter event flags, '+(mode==='boss'?'boss fight, ':'post-victory route, ')+'restored atmosphere and reward verified');
  if(mode==='boss'){
   // Isolated test fixture reproduces an already-completed contract. The
   // public game cannot set this flag via URL, and no real save is touched.
   const qctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
   try{
    const q=await qctx.newPage();q.setDefaultTimeout(150000);q.on('pageerror',e=>errors.push(e.message));
    const response=await q.goto(base+'qa.html?debug=1&qa=1&enemy=mouse&rank=20&roll=hit&graphics=balanced&party=1&awakeningQA=1',{waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200,'QA fixture must be served from the built game');
    assert.equal(await q.locator('html').getAttribute('data-release-mode'),'qa');
    await q.locator('#debug-launch-button').tap();
    const g=q.locator('#game');await q.locator('#game[data-encounter-state=ready]').waitFor();
    const before=JSON.parse(await g.getAttribute('data-party-battle'));
    await move(q,'specials');
    for(const id of ['waterSlash','earthSlash','windSlash','woodSlash'])assert.match(await str(q.locator('[data-move='+id+']:not([hidden])')),/剣戟.*6/);
    await shot(q,'specials-portrait');await q.setViewportSize({width:852,height:393});await shot(q,'specials-landscape');
    await move(q,'windSlash');
    assert.equal(await q.locator('[data-move=specials]').isVisible(),false);
    await move(q,'guard');
    await q.waitForFunction(mp=>JSON.parse(document.querySelector('#game').dataset.partyBattle).mp===mp-6,before.mp);
    assert.equal(await q.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),null);
    console.log('awakened special menu portrait/landscape and 6-TP cost verified');
   }finally{await qctx.close();}
  }
  assert.deepEqual(errors,[]);
 }
} catch(error){console.log('chapter failure',error.message,errors);await shot(page,'failure').catch(()=>{});throw error;}finally{await ctx.close();await browser.close();}
