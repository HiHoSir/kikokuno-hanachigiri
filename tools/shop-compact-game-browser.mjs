// Actual player entry through existing doors, game bridge and transaction state.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {roomExteriorPoint} from '../game/room-entrances.mjs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {interiorWalkingYaw} from '../game/interior-view.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
const base=(process.env.MAP_TEST_URL||'http://127.0.0.1:8898/').replace(/\/$/,'');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('test-results',{recursive:true});
try{
 const forest=process.env.SHOP_CASE==='forest';
 for(const scenario of forest?[{zone:'woodwork-village',room:'woodwork-gear',type:'gear',target:{x:211,z:137}},{zone:'woodwork-village',room:'woodwork-goods',type:'tea',target:{x:126,z:149}}]:[{zone:'bridge-village',room:'bridge-gear-shop',type:'gear',target:{x:211,z:137}},{zone:'lake',room:'tea',type:'tea',target:{x:126,z:149}}]){
  const gearId=forest?'oakTachi':'windPinwheel',actor=forest?'hizuki':'shirotae',item=forest?'purifyingMedicine':'herb',money=forest?1300:300;
  const ctx=await browser.newContext({viewport:process.env.SHOP_LANDSCAPE_ONLY==='1'?{width:852,height:393}:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message);});
  const p=roomExteriorPoint(scenario.zone,scenario.room);
  const fromCounter=process.env.SHOP_START_COUNTER!=='0';
  const save={...checkpoint(scenario.zone,p,2),money,...(forest?{windFlags:31,innerVesselDock:'forest',handled:['mizuchi-boss','earth-guardian','wind-tengu','woodwork-intro']}:{}),...(fromCounter?{interior:{id:scenario.room,...scenario.target,heading:Math.PI}}:{})};
  const data={};assert.ok(writeSuspend({getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v},save));
  await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},data);
  await page.goto(base+'/game/?qa=1&graphics=balanced&v=shopCompact1',{waitUntil:'domcontentloaded'});
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-zone="'+scenario.zone+'"][data-cinema=done]').waitFor({timeout:90000});
  console.log(scenario.type,'on exterior',await page.locator('#game').evaluate(e=>({x:e.dataset.x,z:e.dataset.z})));
  if(fromCounter)await page.locator('#game[data-lake-room="'+scenario.room+'"]').waitFor({timeout:30000});
  else {await page.keyboard.down('ArrowUp');try{await page.locator('#game[data-lake-room="'+scenario.room+'"]').waitFor({timeout:30000});}finally{await page.keyboard.up('ArrowUp');}}
  await page.locator('.lake-room[data-transition=ready]').waitFor({timeout:90000});
  const frame=page.frameLocator('.lake-room__frame'),view=frame.locator('#view[data-ready=true]');
  await view.waitFor({timeout:90000});console.log(scenario.type,'entered',await view.evaluate(e=>({x:e.dataset.x,z:e.dataset.z})));
  if(!fromCounter)await frame.locator('#screen').tap();
  const read=()=>view.evaluate((e,yaw)=>({x:+e.dataset.x,z:+e.dataset.z,yaw}),interiorWalkingYaw);
  const held=new Set(),until=Date.now()+85000;let tick=0;
  if(!fromCounter)try{
   for(;;){
    const q=await read(),dx=scenario.target.x-q.x,dz=scenario.target.z-q.z,d=Math.hypot(dx,dz);
    if(d<13&&await frame.locator('#target-marker').isVisible())break;
    if(Date.now()>until)throw Error('counter not reached '+JSON.stringify(q));
    if(++tick%30===0)console.log(scenario.type,'walking',q);
    const side=(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))/d,down=(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw))/d,next=new Set();
    if(Math.abs(side)>.29)next.add(side>0?'ArrowRight':'ArrowLeft');if(Math.abs(down)>.29)next.add(down>0?'ArrowDown':'ArrowUp');
    for(const k of held)if(!next.has(k)){await page.keyboard.up(k);held.delete(k);}
    for(const k of next){await page.keyboard.down(k);held.add(k);}await page.waitForTimeout(100);
   }
  }finally{for(const k of held)await page.keyboard.up(k);}
  if(!fromCounter)console.log(scenario.type,'counter',await read());await frame.locator('#screen').tap();await frame.locator('#room-service[open]').waitFor({timeout:45000});
  const shop=frame.locator('.classic-shop-root'),action=(name,value)=>shop.locator('[data-shop-action="'+name+'"]'+(value!==undefined?'[data-shop-value="'+value+'"]':''));
  if(scenario.type==='gear'){
   await action('compare',actor).tap();await action('pick',gearId).tap();assert.equal(await action('purchase','equip').isDisabled(),false);
  }else{await action('owner','bag').tap();await action('pick',item).tap();await action('add',1).tap();}
  await shop.locator('.classic-range').getByText(/品/).count().catch(()=>0);
  for(let i=0;i<20&&!((await shop.locator('.classic-range').innerText()).includes('品'));i++)await page.waitForTimeout(200);
  const tall=await shop.locator('.classic-range').innerText();assert.match(tall,/品/);
  if(process.env.SHOP_LANDSCAPE_ONLY!=='1'){console.log(scenario.type,'portrait',tall);await page.screenshot({path:'test-results/live-shop-'+(forest?'forest-':'')+scenario.type+'-portrait.png',timeout:90000});await page.setViewportSize({width:852,height:393});await page.waitForTimeout(700);}
  console.log(scenario.type,'landscape',await shop.locator('.classic-range').innerText());
  await page.screenshot({path:'test-results/live-shop-'+(forest?'forest-':'')+scenario.type+'-landscape.png',timeout:90000});
  const wallet=shop.locator('.classic-wallet');
  if(scenario.type==='gear'){await action('purchase','equip').tap();await action('yes').tap();assert.match(await shop.locator('.classic-prompt').innerText(),/装備/);await action('continue').tap();assert.match(await wallet.innerText(),forest?/730/:/242/);assert.equal(await action('compare',actor).getAttribute('aria-pressed'),'true');assert.equal(await action('pick',gearId).getAttribute('aria-pressed'),'true');assert.match(await shop.locator('.classic-detail').innerText(),forest?/樫.*太刀/:/風車/);}
  else {await action('purchase').tap();await action('yes').tap();assert.match(await shop.locator('.classic-prompt').innerText(),/買/);await action('continue').tap();assert.match(await wallet.innerText(),forest?/1216/:/284/);assert.match(await shop.locator('.classic-detail').innerText(),/2.*個/);}
  console.log(scenario.zone,scenario.type,'transaction and return verified');assert.deepEqual(errors,[]);await ctx.close();
 }
}finally{await browser.close();}
