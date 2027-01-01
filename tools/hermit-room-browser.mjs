// Exercise actual hosted interior renderer and shared perspective/input using
// a local, nonproduction QA bridge. No outdoor placement or training event.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import chromiumBinary from '@sparticuz/chromium';
const base=process.env.QA_HERMIT_URL??'http://127.0.0.1:8919/game/';
const out=process.env.QA_SCREENSHOTS??'screens/hermit-interior';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??await chromiumBinary.executablePath(),args:[...chromiumBinary.args,'--enable-unsafe-swiftshader']});
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}</style><script>
 addEventListener('DOMContentLoaded',()=>{
 const frame=document.createElement('iframe');frame.lakeRoomBridge={
 room:'hermit',zone:'world',instanceId:'fuujin-hermit',readNarrative:()=>({}),readParty:()=>[],presented(){document.body.dataset.presented='yes';},
 leave(portal){document.body.dataset.leave=portal;},
 readRunMultiplier:()=>1
 };
 frame.src='runtime/lake-interior-3d/index.html?live=lake&qa=1&graphics=balanced';document.body.append(frame);
 });
 </script><body></body>`;
const timeout=150000;
async function inspect(portrait){
 const label=portrait?'portrait':'landscape';
 const ctx=await browser.newContext({viewport:portrait?{width:393,height:852}:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[],badAssets=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(!r.ok()&&r.status()!==304)badAssets.push([r.status(),r.url()]);});
 await page.route('**/hermit-qa-harness.html',r=>r.fulfill({contentType:'text/html',body:html}));
 const view=page.frameLocator('iframe').locator('#view');
 const data=()=>view.evaluate(e=>({...e.dataset}));
 const pos=async()=>{const d=await data();return [Number(d.x),Number(d.z)];};
 const snap=async n=>{await page.screenshot({path:out+'/'+label+'-'+n+'.png',timeout});};
 async function walkTo(x,z){
  for(let n=0;n<20;n++){
   const [a,b]=await pos(),dx=x-a,dz=z-b;
   if(Math.hypot(dx,dz)<8)return;
   const side=dx*Math.cos(.43)+dz*Math.sin(.43),down=-dx*Math.sin(.43)+dz*Math.cos(.43);
   const k=Math.round(Math.atan2(side,down)/(Math.PI/4));
   const keys=[...(Math.abs(Math.sin(k*Math.PI/4))>.3?[side>0?'ArrowRight':'ArrowLeft']:[]),...(Math.abs(Math.cos(k*Math.PI/4))>.3?[down>0?'ArrowDown':'ArrowUp']:[])];
   const step=Math.min(30,Math.max(5,Math.hypot(dx,dz)*.60));
   await page.keyboard.down('Shift');for(const key of keys)await page.keyboard.down(key);
   try{await view.evaluate((e,[a,b,step])=>new Promise((ok,fail)=>{const start=performance.now();function poll(){if(parent.document.body.dataset.leave||Math.hypot(Number(e.dataset.x)-a,Number(e.dataset.z)-b)>step)return ok();if(performance.now()-start>30000)return fail(Error('Movement blocked: '+e.dataset.x+','+e.dataset.z));requestAnimationFrame(poll);}poll();}),[a,b,step]);}
   finally{for(const key of keys)await page.keyboard.up(key);await page.keyboard.up('Shift');}
   if(await page.locator('body').getAttribute('data-leave'))return;
  }
  throw Error('Could not walk to '+x+','+z+' actual '+await pos());
 }
 try {
  await page.goto(base+'hermit-qa-harness.html',{waitUntil:'domcontentloaded',timeout});
  await page.locator('body[data-presented=yes]').waitFor({timeout});
  await page.frameLocator('iframe').locator('#view[data-ready=true][data-place=hermit][data-room-camera=shared-local][data-x]').waitFor({timeout});
  const begin=await pos();assert.deepEqual(begin,[149,284]);
  assert.equal(await view.getAttribute('data-height'),'0.00');
  // Focus actual iframe without moving the character.
  await page.frameLocator('iframe').locator('#screen').evaluate(el=>{el.setAttribute('tabindex','0');el.focus();});
  await page.waitForTimeout(500);await snap('entry');console.log('entry',label,await data());
  await walkTo(149,151);await page.waitForTimeout(350);
  const p=await pos();assert.ok(Math.hypot(p[0]-149,p[1]-151)<12);
  assert.equal(await view.getAttribute('data-height'),'0.02');
  await snap('approach');
  console.log(label,'approach',p,'render',await view.getAttribute('data-room-render'));
  await walkTo(149,294);
  // A single real boundary crossing calls the bridge; no action button.
  if(!await page.locator('body').getAttribute('data-leave')){
   await page.keyboard.down('ArrowDown');try{await page.locator('body[data-leave=primary]').waitFor({timeout:25000});}finally{await page.keyboard.up('ArrowDown');}
  }
  assert.equal(await page.locator('body').getAttribute('data-leave'),'primary');
  assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
  console.log('PASS',label,begin,p,'exit primary');
 }catch(e){console.error('FAILED',label,await data().catch(()=>null),errors,badAssets);await snap('failed').catch(()=>{});throw e;}
 finally{await ctx.close();}
}
try{await inspect(false);await inspect(true);}finally{await browser.close();}
