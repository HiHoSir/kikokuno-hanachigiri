import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {writeSuspend} from '../game/suspend.mjs';
import {inkCast,castRadius} from '../game/valley-placements.mjs';
import {initialYaw} from '../game/view.mjs';
import {canWalk,streamX} from '../game/world.mjs';
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8782/game/';
const browser=await driver.launch(process.env.WALK_CHROMIUM_PATH&&engine==='chromium'?{executablePath:process.env.WALK_CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']}:{});fs.mkdirSync('test-results',{recursive:true});
const [hostX,hostZ]=inkCast[1];
// The public position is rounded to centimetres. The exact movement
// predicate is tested in the unit sweep; do not turn a 4mm display rounding
// at the protected shoreline into a false browser failure.
const roundedSafe=p=>canWalk(p.x,p.z,.16-Math.SQRT2*.0051,false);

function saveAt(x,z){let saved;assert.ok(writeSuspend({getItem:()=>null,setItem:(_k,v)=>saved=v},{zone:'valley',x,z,face:[0,-1],gateStory:'unmet',thanked:false,teaState:'ready',stoneSeen:false,heart:0,money:0}),JSON.stringify({x,z}));return saved;}
async function load(viewport,p){
 const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],saved=saveAt(p.x,p.z);page.on('pageerror',e=>errors.push(e.message));await context.addInitScript(v=>localStorage.setItem('hanachigiri:story:suspend',v),saved);
 await page.goto(base+'?v=walkAssist1&graphics=balanced',{timeout:120000,waitUntil:'domcontentloaded'});
 await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap({timeout:30000});
 await page.locator('#game[data-zone=valley][data-cinema=done][data-x]').waitFor({timeout:90000});
 const xy=()=>page.locator('#game').evaluate(el=>({x:Number(el.dataset.x),z:Number(el.dataset.z)}));
 const aim=async(wx,wz)=>{
  const sx=wx*Math.cos(initialYaw)+wz*Math.sin(initialYaw),sy=-wx*Math.sin(initialYaw)+wz*Math.cos(initialYaw);
  if(viewport.width<viewport.height){const b=await page.locator('#view').boundingBox(),ox=b.x+b.width*.52,oy=b.y+b.height*.53;await page.mouse.move(ox,oy);await page.mouse.down();await page.mouse.move(ox+sx*27,oy+sy*27,{steps:4});}
  else{const b=await page.locator('#pad').boundingBox(),ox=b.x+b.width/2,oy=b.y+b.height/2;await page.mouse.move(ox,oy);await page.mouse.down();await page.mouse.move(ox+sx*b.width*.24,oy+sy*b.width*.24,{steps:4});}
 };
 return {context,page,errors,xy,aim,saved};
}
try{
 // Continuous player input initially meets the host; then the specific NPC
 // yields. Only the real app entry is used, with a valid isolated save.
 const p=await load({width:393,height:852},{x:hostX,z:hostZ+.75});
 try {
  await p.aim(0,-1);
  await p.page.waitForFunction(z=>Number(document.querySelector('#game').dataset.z)<z-.035,hostZ,{timeout:90000});
  await p.page.mouse.up();const q=await p.xy();assert.ok(roundedSafe(q));
  assert.ok(Math.abs(q.x-hostX)<.16,JSON.stringify(q));
  await p.page.screenshot({path:'test-results/'+engine+'-walk-assist-portrait.png'});
  assert.deepEqual(p.errors,[]);assert.equal(await p.page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),p.saved);
  console.log(engine,'portrait drag, host passed only by held direction, save preserved',q);
 }finally{await p.context.close();}
 // Real landscape stick along a stream. It may hit a natural bank obstacle,
 // but neither the assist nor repeated input may enter the stream.
 const z=4,x=streamX(z)-3.2,q=await load({width:852,height:393},{x,z});
 try{
  await q.aim(1,0);await q.page.waitForTimeout(3000);await q.page.mouse.up();
  const after=await q.xy();assert.ok(after.x>x+.10,JSON.stringify(after));assert.ok(roundedSafe(after),JSON.stringify(after));assert.ok(after.x<streamX(after.z)-1,JSON.stringify(after));
  await q.page.screenshot({path:'test-results/'+engine+'-walk-assist-landscape.png'});assert.deepEqual(q.errors,[]);
  console.log(engine,'landscape stick, stream boundary remains safe',after);
 }finally{await q.context.close();}
}finally{await browser.close();}
