import {roadsideInputYaw} from '../game/walking-camera.mjs';import {initialYaw} from '../game/view.mjs';
import {FOREST_DUNGEON,FOREST_SANCTUM,FOREST_LOCAL_POINTS,FOREST_LOCAL_GATES} from '../game/forest-dungeon-layout.mjs';
import {createRequire} from 'node:module';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';import {writeSuspend,saveKey} from '../game/suspend.mjs';import {toContinuousWorld} from '../game/wind-field-model.mjs';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const engine=process.env.WOODWORK_ENGINE==='webkit'?webkit:chromium;
const base=(process.env.MAP_TEST_URL||'http://127.0.0.1:8899/').replace(/\/$/,'');
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const makeSave=(zone,p)=>{const state=checkpoint(zone,p,2);state.windFlags=31;state.handled.push('wind-tengu');state.innerVesselDock='forest';const bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));return bytes;};
const errors=[];fs.mkdirSync('screens',{recursive:true});
const portrait={width:393,height:852},landscape={width:852,height:393},key=saveKey('suspend',1);
const shot=(page,name)=>page.screenshot({path:`screens/forest-${name}.png`,timeout:120000});
const text=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
async function open(name,viewport,zone,p,doTest){
 if(process.env.WOODWORK_CASE&&!process.env.WOODWORK_CASE.split(',').includes(name))return;
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1});const page=await context.newPage();page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message);});page.on('console',m=>{if(m.type()==='error'){console.log(m.type(),m.text().slice(0,300));if(/shader error|VALIDATE_STATUS|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());}});page.setDefaultTimeout(120000);await context.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},makeSave(zone,p));
 try{await page.goto(base+'/game/?qa=1&graphics=balanced&v=forestFallen1',{waitUntil:'domcontentloaded'});console.log(name,'navigated');await page.locator('#game[data-ready=true]').waitFor();console.log(name,'ready');await page.locator('#opening-resume:not([disabled])').tap();await page.locator(`#game[data-cinema=done][data-zone=${zone}][data-hero="3d"]`).waitFor();await page.waitForTimeout(800);console.log(name,'resumed');await doTest(page);}
 catch(e){console.error(name,e.message,errors);await shot(page,name+'-failure').catch(()=>{});throw e;}finally{await context.close();}
}
async function position(page){return page.locator('#game').evaluate(e=>({x:Number(e.dataset.heroX??e.dataset.x),z:Number(e.dataset.heroZ??e.dataset.z),zone:e.dataset.zone}));}
async function aim(page,ux,uz){const p=await position(page),yaw=p.zone==='world'?roadsideInputYaw(p,'world'):initialYaw,sx=ux*Math.cos(yaw)+uz*Math.sin(yaw),sy=-ux*Math.sin(yaw)+uz*Math.cos(yaw),b=await page.locator('#pad').boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+sx*b.width*.24,y+sy*b.width*.24,{steps:4});}
async function crossDir(page,[u,v],target){const g=page.locator('#game');await aim(page,u,v);try{for(let i=0;i<100;i++){if(await g.getAttribute('data-zone')===target)return;await page.waitForTimeout(250);if(i%8===0)console.log('cross',target,i,await position(page));}throw Error('Did not reach '+target);}finally{await page.mouse.up();}}
try {
 for (const [name,view,zone,p] of [['dense',landscape,'forest-dungeon',FOREST_LOCAL_POINTS.dense],['gap',landscape,'forest-dungeon',FOREST_LOCAL_POINTS.gap],['sacred',landscape,'forest-sanctum',FOREST_LOCAL_POINTS.contract],['dense-portrait',portrait,'forest-dungeon',FOREST_LOCAL_POINTS.dense],['hill',landscape,'forest-dungeon',{x:(840-490)/18,z:(740-772)/18}],['fallen-close',landscape,'forest-dungeon',{x:12,z:-27}],['jizo',landscape,'forest-dungeon',{x:-9,z:-7.8}],['bamboo',landscape,'forest-dungeon',{x:-11,z:-12}],['foothill',landscape,'field',{x:-12,z:7}],['foothill-east',landscape,'field',{x:7,z:1}],['foothill-road',landscape,'field',{x:-13.9,z:3.4}],['sasa-road',landscape,'forest-dungeon',{x:-13.4,z:-10.6}],['sasa-portrait',portrait,'forest-dungeon',{x:-13.4,z:-10.6}]]) {
 await open(name,view,zone,p,async page=>{await page.waitForTimeout(800);await shot(page,name);
 if(name==='dense'||name==='gap'){
  await page.keyboard.press('e');const story=page.locator('#story');await story.waitFor();assert.ok((await text(page.locator('#speaker'))).includes('緋月'));await shot(page,name+'-dialogue');
  for(let i=0;i<5&&(await story.isVisible());i++){await page.waitForTimeout(300);await page.keyboard.press('e');}await story.waitFor({state:'hidden'});
  await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await page.locator('#opening-resume:not([disabled])').waitFor();const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));assert.ok(saved.handled.includes(name==='dense'?'forest-dense-seen':'forest-gap-seen'));assert.equal(saved.zone,zone);console.log(name,'observation and save verified');
 }
 });
 }
 for(const g of FOREST_LOCAL_GATES){
 await open(g.id+'-roundtrip',landscape,g.zone,g.inside,async page=>{await crossDir(page,g.out,'world');await page.waitForTimeout(1000);await shot(page,g.id+'-exit');await crossDir(page,g.fieldThrough,g.zone);await page.waitForTimeout(1000);await shot(page,g.id+'-entry');console.log(g.id,'roundtrip verified');});
 }
 for(const b of FOREST_DUNGEON.bridges){
 await open('bridge-'+b.id,landscape,FOREST_DUNGEON.id,b.a,async page=>{for(const [a,c] of [[b.a,b.b],[b.b,b.a]]){const dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);await aim(page,dx/len,dz/len);try{await page.waitForFunction(({a,dx,dz,len})=>{const e=document.querySelector('#game'),x=Number(e.dataset.heroX??e.dataset.x),z=Number(e.dataset.heroZ??e.dataset.z);return ((x-a.x)*dx+(z-a.z)*dz)/len>len-.25;},{a,dx,dz,len},{timeout:90000});}finally{await page.mouse.up();}const q=await position(page);assert.ok(Math.hypot(q.x-c.x,q.z-c.z)<.55,JSON.stringify(q));await shot(page,'bridge-'+b.id+'-'+(a===b.a?'out':'back'));}console.log(b.id,'bridge roundtrip verified');});
 }
 assert.deepEqual(errors,[]);console.log('forest local visual smoke verified');
}finally{await browser.close();}
