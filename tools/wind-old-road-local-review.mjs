import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {checkpoint} from './party-qa-fixtures.mjs';
import {writeSuspend} from '../game/suspend.mjs';
import {toContinuousWorld,windWalkable} from '../game/wind-field-model.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=process.env.REVIEW_DIR??'screens';mkdirSync(dir,{recursive:true});
const point={x:184.9,z:140.1};assert(windWalkable(point.x,point.z,.16));
const bytes={};assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},{...checkpoint('world',toContinuousWorld(point),2),windFlags:7}));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const before of (process.env.AFTER_ONLY?[false]:[true,false])){
 const name=before?'before':'after';
 const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await ctx.newPage();page.setDefaultTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader error|VALIDATE_STATUS|THREE.WebGLProgram/.test(m.text()))errors.push(m.text());});
 if(before)for(const f of ['wind-field-scene.mjs','susuki-habitat.mjs']){const body=execFileSync('git',['show','HEAD:game/'+f],{encoding:'utf8'});await page.route('**/game/'+f+'*',r=>r.fulfill({status:200,contentType:'text/javascript',body}));}
 const loc=page.locator('#game'),pos=()=>loc.evaluate(e=>({x:+e.dataset.x,z:+e.dataset.z,zone:e.dataset.zone,battle:e.dataset.encounter}));
 try{
  await ctx.addInitScript(bytes=>{for(const[k,v]of Object.entries(bytes))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
  await page.goto('http://127.0.0.1:8815/game/?graphics=balanced&qa=1&v=satoyamaWind1',{waitUntil:'domcontentloaded'});
  await page.locator('#game[data-ready=true]').waitFor();await page.locator('#opening-resume').tap();await page.locator('#game[data-cinema=done][data-zone=world]').waitFor();
  await page.waitForFunction(()=>document.querySelector('#game').dataset.hero==='3d');
  await page.waitForTimeout(5000);console.log(name,'resumed',await pos());
  await page.screenshot({path:dir+'/'+name+'-portrait.png'});
  await page.setViewportSize({width:852,height:393});await page.waitForTimeout(3500);await page.screenshot({path:dir+'/'+name+'-landscape.png'});
  if(!before){
   const origin=await pos();await page.keyboard.down('ArrowUp');try{await page.waitForFunction(p=>{const d=document.querySelector('#game').dataset;return Math.hypot(+d.x-p.x,+d.z-p.z)>.70},origin,{timeout:30000});}finally{await page.keyboard.up('ArrowUp');}
   console.log(name,'walked',await pos());await page.screenshot({path:dir+'/after-walk.png'});assert.equal((await pos()).zone,'world');
  }
  assert.deepEqual(errors,[]);console.log(name,'JS/shader errors 0');
 }finally{await ctx.close();}
}
await browser.close();
