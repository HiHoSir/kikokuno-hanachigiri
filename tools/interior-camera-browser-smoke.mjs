import {webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {roomExteriorPoint} from '../game/room-entrances.mjs';
import {makePlans} from '../prototypes/current/dist/lake-interior-3d/plans.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../prototypes/current/dist/home-study/plans.json',import.meta.url))),plans=makePlans(data.fish,data);
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8977/game/';
const browser=await webkit.launch();
const rooms=[['sawane-home','valley'],['tea','lake'],['inn','lake'],['gear','lake'],['home','lake'],['cedar-home','lake'],['plaster-home','lake']];
const cases=rooms.flatMap(([id,zone],i)=>[{id,zone,n:i%2+1,portrait:Boolean(i%2)},{id,zone,n:2-i%2,portrait:!Boolean(i%2)}]);
const selected=process.env.QA_ROOM;const work=cases.filter(c=>!selected||c.id===selected);
let at=0,passed=0;const failed=[];
async function run({id,zone,n,portrait}){
 const plan=plans[id],p=roomExteriorPoint(zone,id),[l,r,z]=plan.exit,x=(l+r)/2,start=z-5;
 assert.ok(plan.clear(x,start),id+' exit approach');
 let saved;assert.ok(writeSuspend({setItem:(_k,v)=>saved=v,getItem:()=>null},{...checkpoint(zone,p,n),interior:{id,x,z:start,heading:0}}),id);
 const ctx=await browser.newContext({viewport:portrait?{width:393,height:852}:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await ctx.addInitScript(s=>localStorage.setItem('hanachigiri:story:suspend',s),saved);
  await page.goto(base+'?qa=1&graphics=balanced',{waitUntil:'domcontentloaded',timeout:120000});
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume').tap({timeout:30000});
  const ready=page.locator('.lake-room[data-transition=ready][data-in-room]');
  await ready.waitFor({timeout:120000});
  const view=page.frameLocator('.lake-room__frame').locator('#view[data-ready=true][data-room-camera=shared-local][data-x][data-z]');
  await view.waitFor({timeout:90000});
  assert.equal(Number(await view.getAttribute('data-x')),x);
  assert.ok(Math.abs(Number(await view.getAttribute('data-z'))-start)<.01);
  if(n===2)await view.evaluate(el=>new Promise((resolve,reject)=>{const t=performance.now();function poll(){try{if(JSON.parse(el.dataset.partyPose).some(q=>q.id==='shirotae'&&q.ready&&q.clear&&q.visible))return resolve();}catch{}if(performance.now()-t>60000)return reject(Error(el.dataset.partyPose));requestAnimationFrame(poll);}poll();}));
  if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+id+'-'+(portrait?'portrait':'landscape')+'.png'});
  await page.keyboard.down('ArrowDown');try{await ready.waitFor({state:'hidden',timeout:30000});}finally{await page.keyboard.up('ArrowDown');}
  await page.waitForFunction(({x,z})=>{const d=document.querySelector('#game').dataset;return Math.hypot(Number(d.x)-x,Number(d.z)-z)<.25;},p,{timeout:20000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),saved);
  assert.deepEqual(errors,[]);
  console.log('PASS',id,portrait?'portrait':'landscape',n);passed++;
 }catch(e){console.error('FAIL',id,portrait,n,e.message,errors);failed.push({id,portrait,n,error:e.message});if(process.env.QA_SCREENSHOTS)await page.screenshot({path:process.env.QA_SCREENSHOTS+'/'+id+'-'+(portrait?'portrait':'landscape')+'-fail.png'});}
 finally{await ctx.close();}
}
try{await Promise.all(Array.from({length:2},async()=>{while(at<work.length)await run(work[at++]);}));}finally{await browser.close();}
console.log('Shared interior camera: '+passed+'/'+work.length);assert.deepEqual(failed,[]);
