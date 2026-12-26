// Run against the real built game: BASE=http://127.0.0.1:8765 WEBKIT=1 node tools/wind-reconciliation-browser-smoke.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {writeSuspend} from '../game/suspend.mjs';
import {windBridgePoint,WIND_TENGU_TRIGGER} from '../game/wind-tengu-event.mjs';
import {toContinuousWorld} from '../game/wind-field-model.mjs';
import {createShirotaeProgress} from '../game/shirotae-growth.mjs';
import {MAX_HEART,heroGrowth} from '../game/hero-growth.mjs';
const pw=await import('playwright'),engine=process.env.WEBKIT==='1'?pw.webkit:pw.chromium,base=process.env.BASE??'http://127.0.0.1:8765';
const browser=await engine.launch();
fs.mkdirSync('test-results',{recursive:true});
try{
 for(const [flags,viewport] of [[7,{width:852,height:393}],[15,{width:393,height:852}]]){
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await ctx.newPage(),errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('crash',()=>errs.push('browser crashed'));
  const point=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER+.35)),hero=heroGrowth(MAX_HEART);
  let seed=null;
  assert.ok(writeSuspend({getItem:()=>null,setItem:(_,v)=>{seed=v;}},{zone:'world',...point,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian',...(flags===15?['wind-tengu']:[])],windFlags:flags,shirotaeFlags:1,shirotaeProgress:createShirotaeProgress(),heart:MAX_HEART,money:1000,combatVitals:{hp:hero.hp,mp:hero.mp,items:3}}));
  await page.addInitScript(s=>localStorage.setItem('hanachigiri:story:suspend',s),seed);
  await page.goto(base+'/game/index.html?qa=1&graphics=balanced&v=tenguBond1');
  const game=page.locator('#game'),state=()=>game.evaluate(e=>({...e.dataset}));
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});await page.locator('#opening-resume:not([disabled])').tap({timeout:60000});
  await page.locator('#game[data-zone=world][data-x][data-z]').waitFor({timeout:90000});
  await page.keyboard.down('ArrowUp');await page.waitForTimeout(450);await page.keyboard.up('ArrowUp');
  await page.locator('#game[data-wind-entrance]').waitFor({timeout:45000});
  const advance=async()=>{if(await page.locator('#story').isVisible())await page.keyboard.press('e');await page.waitForTimeout(450);};
  if(flags===7){
   for(let i=0;i<30&&!(await state()).encounter;i++)await advance();
   await page.locator('#game[data-encounter]').waitFor({timeout:60000});
   for(let i=0;i<100&&!(await state()).tenguAftermath;i++){
    for(const q of ['[data-move=close]','[data-move=attack]']){const btn=page.locator(q);if(await btn.isVisible()&&await btn.isEnabled()){await btn.tap();break;}}
    await page.waitForTimeout(500);
   }
  }
  await page.locator('#game[data-tengu-aftermath]').waitFor({timeout:60000});
  assert.equal((await state()).windStoryFlags,'15');assert.ok(!(await state()).questInstruments.includes('wind-flute'));
  const phases=new Set();
  for(let i=0;i<160;i++){
   const s=await state(),phase=s.tenguAftermath;
   if(phase&&!phases.has(phase)){phases.add(phase);if(phase==='children'){assert.equal(s.windChildrenCount,'2');await page.screenshot({path:'test-results/wind-children-'+flags+'.png'});}if(phase==='kite-dialogue')await page.screenshot({path:'test-results/wind-kite-'+flags+'.png'});}
   assert.ok(!s.encounter,'reconciliation never starts another battle');
   if(!phase&&s.windStoryFlags==='31')break;
   await advance();
  }
  const s=await state();assert.equal(s.windStoryFlags,'31');assert.equal(s.tenguAftermath,undefined);assert.ok(s.questInstruments.includes('wind-flute'));assert.ok(phases.has('children')&&phases.has('depart'));assert.deepEqual(errs,[]);
  await ctx.close();console.log('Wind reconciliation',flags,viewport,'PASS');
 }
}finally{await browser.close();}
