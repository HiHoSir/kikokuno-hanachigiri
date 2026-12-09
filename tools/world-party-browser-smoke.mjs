// Serve the built dist directory, then run this smoke test with Playwright installed.
// Example: BASE=http://127.0.0.1:8765 WEBKIT=1 node tools/world-party-browser-smoke.mjs
import assert from 'node:assert/strict';
const wk=process.env.WEBKIT==='1',pw=process.env.PLAYWRIGHT_MODULE_URL?await import(process.env.PLAYWRIGHT_MODULE_URL):await import('playwright');
const browser=wk?await pw.webkit.launch():await pw.chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
const base=process.env.BASE??'http://127.0.0.1:8797',dirOrder=['S','SE','E','NE','N','NW','W','SW'];
try{
 const p=await browser.newPage({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,ignoreHTTPSErrors:true});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base+'/prototypes/current/dist/world-study/?party=three&qa=1&v=party-draw4');
 await p.waitForFunction(()=>document.querySelector('#scene').dataset.pose,{},{timeout:60000});
 const initial=await p.locator('canvas[data-actor]').evaluateAll(canvases=>canvases.map(c=>{
  const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0,white=0,red=0,dark=0,x=0,y=0;
  for(let i=0;i<a.length;i+=4)if(a[i+3]===255){count++;const [r,g,b]=[a[i],a[i+1],a[i+2]];
   if(Math.min(r,g,b)>171&&Math.max(r,g,b)-Math.min(r,g,b)<55)white++;
   if(r>g+26&&r>b+23&&r>80)red++;
   if(Math.max(r,g,b)<92)dark++;
   x+=(i/4)%c.width;y+=Math.floor(i/4/c.width);
  }
  return {id:c.dataset.actor,pose:c.dataset.pose,count,white,red,dark,x:x/count,y:y/count};
 }));
 assert.deepEqual(initial.map(a=>a.id),['hizuki','shirotae','ainagi']);
 assert.ok(initial.every(a=>a.count>300&&a.pose==='stand:N:0'),JSON.stringify(initial));
 // Test the actual pixels that reached each scene layer, not just the party state.
 assert.ok(initial[0].red>initial[2].red+25,'leading layer contains Hizuki\'s red attire');
 assert.ok(initial[1].white>initial[0].white+150,'middle layer contains Shirotae\'s ivory attire');
 assert.ok(initial[2].dark>initial[1].dark+80,'rear layer contains Ainagi\'s darker attire');
 assert.ok(initial[0].y<initial[1].y&&initial[1].y<initial[2].y,'initial field order at separate positions');
 const frame=()=>p.evaluate(()=>{
  const el=document.querySelector('#scene');
  return {lead:JSON.parse(el.dataset.player),party:JSON.parse(el.dataset.party),images:Object.fromEntries([...document.querySelectorAll('canvas[data-actor]')].map(c=>[c.dataset.actor,c.dataset.pose]))};
 });
 const tested=new Set();
 for(const [key,t] of [['ArrowUp',620],['ArrowRight',480],['ArrowDown',430],['ArrowLeft',520]]){
  await p.keyboard.down(key);await p.waitForTimeout(t);
  const o=await frame();
  for(const v of [o.lead,...o.party]){
   const id=v[6]??'hizuki',pose=o.images[id];
   if(!pose)continue;
   const [motion,facing]=pose.split(':');assert.equal(facing,dirOrder[v[2]],JSON.stringify({id,o}));
   if(motion==='walk')tested.add(id+':'+facing);
  }
  await p.keyboard.up(key);await p.waitForTimeout(100);
 }
 assert.ok(tested.has('hizuki:E')&&tested.has('hizuki:W')&&tested.has('hizuki:N')&&tested.has('hizuki:S'),JSON.stringify([...tested]));
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify({engine:wk?'WebKit':'Chromium',initial,tested:[...tested],errs}));
}finally{await browser.close();}
