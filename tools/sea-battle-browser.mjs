import {trackBattleReturn,assertBattleReturnHidden} from './battle-hud-return-qa.mjs';
// Actual saved voyage, game combat commands and exact vessel restore.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {innerBoatFrame,innerHullClear,innerShoreAt} from '../game/inner-sea-route.mjs';
import {toContinuousWorld,innerSeaTerrain,innerSeaFootWalkable} from '../game/wind-field-model.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth} from '../game/shirotae-growth.mjs';
import {chromium} from 'playwright';
import chromiumBinary from '@sparticuz/chromium';
const unlearned=process.env.SEA_UNLEARNED==='1';
const kind=process.env.SEA_ENEMY??'tideSnake',natural=process.env.SEA_NATURAL==='1',defeat=process.env.SEA_DEFEAT==='1',berth={x:240,z:natural?34:53,yaw:0},heart=6200,whiteHeart=2200;assert(innerHullClear(berth,innerSeaTerrain));assert.equal(innerShoreAt(berth,innerSeaTerrain,innerSeaFootWalkable,2),null);
const hero=heroGrowth(heart),white=shirotaeGrowth(whiteHeart);
const initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),heart,money:300,combatVitals:{hp:defeat?1:hero.hp,mp:hero.mp,items:0},shirotaeProgress:{heart:whiteHeart,hp:white.hp,mp:white.mp},innerSail:berth,windFlags:31,...(defeat?{lastInn:'bridge-inn'}:{}),handled:['mizuchi-boss','earth-guardian','wind-tengu',...(!unlearned?['fuujin-learned']:[])]},bytes={};
assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},initial));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN??await chromiumBinary.executablePath(),args:[...chromiumBinary.args,'--enable-unsafe-swiftshader']});
mkdirSync('screens',{recursive:true});const ctx=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference'});const page=await ctx.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|glsl|webgl/i.test(m.text()))errors.push(m.text());});
const wait=sel=>page.locator(sel).waitFor({timeout:150000});
const g=page.locator('#game'),attr=n=>g.getAttribute('data-'+n),snap=n=>page.screenshot({path:'screens/sea-'+kind+'-'+n+'.png',timeout:150000});
const move=async n=>page.locator('[data-move='+n+']:not([hidden])').tap({timeout:150000});
const ready=()=>wait('#game[data-encounter-state=ready]');
try{
 await ctx.addInitScript(bytes=>{for(const[k,v]of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);let seed=0xd36b10;Math.random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};},bytes);
 await page.goto((process.env.SEA_TEST_URL??'http://127.0.0.1:8916/game/')+'?graphics=balanced&qa=1'+(natural?'':'&seaBattle='+kind),{waitUntil:'domcontentloaded',timeout:150000});
 await wait('#game[data-ready=true]');await wait('#opening-resume:not([disabled])');await page.locator('#opening-resume').tap({timeout:150000});
 if(natural){await wait('#game[data-cinema=done][data-zone=world]');const b=await page.locator('#pad').boundingBox();assert(b);await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*(.5-.38*.32),b.y+b.height*(.5+.925*.32));try{await ready();}finally{await page.mouse.up();}}
 else await ready();
 await trackBattleReturn(page);
 const actualBerth=JSON.parse(await attr('inner-sail'));
 if(natural){assert.match(await attr('encounter'),/^sea-random-/);assert(Math.hypot(actualBerth.x-berth.x,actualBerth.z-berth.z)>=25,'must have sailed at least one encounter distance');assert(innerHullClear(actualBerth,innerSeaTerrain));}
 else{assert.equal(await attr('encounter'),'sea-random-'+kind);assert.deepEqual(actualBerth,berth);}console.log('ready',await attr('renderer'),await attr('enemy-actors'),await attr('party-pose'),await attr('battle-camera'));
 await page.waitForTimeout(800);await snap('ready-landscape');await page.setViewportSize({width:393,height:852});await page.waitForTimeout(800);await snap('ready-portrait');await page.setViewportSize({width:852,height:393});
 if(unlearned){
 const hp=Number(await attr('encounter-h-p')),before=JSON.parse(await attr('party-battle'));
 assert(hp>0);console.log('initial foe HP',hp);
 await page.evaluate(()=>{const g=document.querySelector('#game');window.__seaTrace=[];let last='';new MutationObserver(()=>{const d=g.dataset,s=[d.encounterState,d.fuujinAttackMode,d.encounterHP,d.partyBattle].join('|');if(last!==s){last=s;window.__seaTrace.push({mode:d.encounterState,attack:d.fuujinAttackMode,hp:+d.encounterHP,party:d.partyBattle});}}).observe(g,{attributes:true});});
 for(let i=0;i<4;i++){
  await move('attack');await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='white',{},{timeout:150000});await move('attack');
  await page.waitForFunction(n=>{const d=document.querySelector('#game').dataset;return d.encounterState==='ready'&&JSON.parse(d.partyBattle).turn>=n},i+1,{timeout:150000});
  if(Number(await attr('encounter-h-p'))<hp)break;
 }
 const trace=await page.evaluate(()=>window.__seaTrace);console.log('unlearned action trace',JSON.stringify(trace));
 assert(trace.some(s=>s.attack==='unreachable'&&s.mode==='attack'));assert(trace.filter(s=>s.mode==='attack'&&s.attack==='unreachable').every(s=>s.hp===hp),'unlearned blade dealt damage');
 assert(trace.some(s=>s.mode==='paper'&&s.hp<hp),'White paper never hit');assert.equal(JSON.parse(await attr('party-battle')).mp,before.mp);
 await move('flee');await page.waitForFunction(()=>!document.querySelector('#game').dataset.encounter,{},{timeout:150000});await assertBattleReturnHidden(page);assert.deepEqual(errors,[]);console.log('unlearned normal attack cannot reach, White paper hits, no MP used');}

 else if(natural){await move('flee');await page.waitForFunction(()=>!document.querySelector('#game').dataset.encounter,{},{timeout:150000});await assertBattleReturnHidden(page);assert.deepEqual(JSON.parse(await attr('inner-sail')),actualBerth);await page.locator('#hero-status-button').tap({timeout:150000});await page.locator('[data-field-command=suspend]').tap({timeout:150000});await page.locator('#suspend').tap({timeout:150000});await wait('#opening-resume:not([disabled])');const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));assert.deepEqual(saved.innerSail,actualBerth);assert.equal(saved.heart,initial.heart);assert.deepEqual(errors,[]);console.log('natural sea encounter, flee, exact vessel save and no rewards',actualBerth);}
 else if(defeat){await move('guard');await page.waitForFunction(()=>document.querySelector('#game').dataset.partyBattle&&JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='white',{},{timeout:150000});await move('guard');await wait('#game[data-encounter-state=lose]');await page.waitForTimeout(1500);await move('close');await page.locator('.lake-room[data-transition=ready]').waitFor({timeout:150000});await assertBattleReturnHidden(page);const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));assert.equal(saved.lastInn,'bridge-inn');assert.equal(saved.zone,'bridge-village');assert.equal(saved.combatVitals.hp,1);assert.equal(saved.money,225);assert.equal(saved.innerSail,undefined);assert.equal(saved.rescueBy,'companion');assert.deepEqual(errors,[]);console.log('sea defeat: correct inn, 1 HP, penalty, vessel rescue',saved.innerVesselDock);}
 else if(process.env.SEA_REVIEW_ONLY==='1'){assert.deepEqual(errors,[]);console.log('both orientations: preview verified');process.exitCode=0;}else{
 // First defend (both actors remain in the boat) then use White's paper attack.
 await move('guard');await page.waitForFunction(()=>document.querySelector('#game').dataset.partyBattle&&JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='white',{},{timeout:150000});
 await move('attack');await wait('#game[data-encounter-state=paper]');await snap('white-paper');await ready();
 console.log('after first round',await attr('party-battle'));
 await move('attack');await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.partyBattle&&JSON.parse(d.partyBattle).picker==='white'},{},{timeout:150000});await move('attack');
 await wait('#game[data-encounter-state=attack]');await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.encounterState==='attack'&&Number(d.attackElapsed)>620&&Number(d.attackElapsed)<900},{},{timeout:150000});
 assert.equal(await attr('fuujin-attack-mode'),'wind-blade');assert.equal(await attr('leap-stage'),'deck');assert.equal(await attr('leap-height'),'0');assert.deepEqual(JSON.parse(await attr('inner-sail')),berth);await snap('short-attack');console.log('deck slash',await attr('leap-travel'),await attr('visual-x'),await attr('visual-z'));
 for(let n=0;n<8;n++){
  await page.waitForFunction(()=>['ready','win','lose'].includes(document.querySelector('#game').dataset.encounterState),{},{timeout:150000});
  const state=await attr('encounter-state');if(state==='win')break;assert.notEqual(state,'lose');
  await move('attack');await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.partyBattle&&JSON.parse(d.partyBattle).picker==='white'},{},{timeout:150000});await move('attack');
 }
 await wait('#game[data-encounter-state=win]');await snap('win');await page.locator('[data-move=close]:not([disabled])').tap({timeout:150000});
 await page.waitForFunction(()=>!document.querySelector('#game').dataset.encounter,{},{timeout:150000});await assertBattleReturnHidden(page);assert.deepEqual(JSON.parse(await attr('inner-sail')),berth);
 await page.locator('#hero-status-button').tap({timeout:150000});await page.locator('[data-field-command=suspend]').tap({timeout:150000});await page.locator('#suspend').tap({timeout:150000});await wait('#opening-resume:not([disabled])');const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey('suspend',1));assert.deepEqual(saved.innerSail,berth);assert(saved.heart>initial.heart);assert.deepEqual(errors,[]);console.log('victory, rewards, original boat bearing, exact saved berth, no errors');}
}catch(e){console.error('ERRORS',errors,await g.evaluate(el=>({...el.dataset})).catch(()=>null));await snap('failure').catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
