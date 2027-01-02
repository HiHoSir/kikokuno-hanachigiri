import {chromium,webkit} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
import {checkpoint} from './party-qa-fixtures.mjs';import {MOON_SHELLS} from '../game/moon-shells.mjs';import {equipmentEmpty,TSUKUMO_PARTS,grantEquipment,selectEquipment} from '../game/equipment.mjs';
import {saveKey,writeSuspend} from '../game/suspend.mjs';
const id='moon-shell-west-cape',p=MOON_SHELLS[id],state=checkpoint('world',{x:p.x,z:p.z-.9},1);state.face=[0,1];Object.assign(state,{lakeCrossed:false,earthSeen:false,earthResolved:false,earthBell:false,earthBriefed:false,handled:['mizuchi-boss']});let e=equipmentEmpty();
for(const [slot,id] of Object.entries(TSUKUMO_PARTS)){e=grantEquipment(e,id);e=selectEquipment(e,slot,id);}
state.equipment=e;
const bytes={},key=saveKey('suspend',1);assert.ok(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));
const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium,launch={};if(process.env.LOCAL_CHROMIUM==='1'){const {default:binary}=await import('@sparticuz/chromium');Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});}const browser=await driver.launch(launch);const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
fs.mkdirSync('test-results',{recursive:true});
const plain=l=>l.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
try{
 await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);Math.random=()=>.99;},bytes);
 await page.goto((process.env.MAP_TEST_URL??'http://127.0.0.1:8795/game/')+'?graphics=balanced&v=eastHarborShell1',{timeout:120000,waitUntil:'domcontentloaded'});await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
 await page.locator('#opening-resume:not([disabled])').tap();await page.locator('#game[data-cinema=done][data-zone=world]').waitFor({timeout:120000});
 await page.locator('#game[data-at='+id+']').waitFor({timeout:30000});await page.waitForTimeout(1500);
 await page.screenshot({path:'test-results/moon-shell-before.png',timeout:120000});
 await page.locator('#view').tap({position:{x:190,y:350}});await page.locator('#story:not([hidden])').waitFor({timeout:30000});assert.match(await plain(page.locator('#story')),/月白の貝殻/);
 await page.screenshot({path:'test-results/moon-shell-pickup.png',timeout:120000});
 for(let i=0;i<5&&await page.locator('#story:not([hidden])').count();i++){await page.locator('#story').tap();await page.waitForTimeout(200);}
 await page.locator('#story').waitFor({state:'hidden'});await page.waitForTimeout(600);await page.screenshot({path:'test-results/moon-shell-after.png',timeout:120000});
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=items]').tap();await page.locator('[data-inventory-tab=key]').tap();assert.equal(await page.locator('[data-inventory-key]').isVisible(),true);assert.match(await plain(page.locator('[data-bond-instruments]')),/月白の貝殻.*1個/);await page.screenshot({path:'test-results/moon-shell-count.png',timeout:120000});
 console.log('pickup and dedicated cumulative inventory shown'); await page.locator('[data-menu-close]').tap();
 await page.locator('[data-field-command=equipment]').tap();const equip=page.locator('[data-equipment-body]');
 await page.locator('[data-equip-slot=feet]').tap();await page.locator('[data-equip-choice=tsukumoWaraji]').tap();
 assert.match(await plain(equip),/緋月の走行速度10%増/);assert.doesNotMatch(await plain(equip),/セット|九十九の契り|追い撃ち|4部位|20%/);await page.screenshot({path:'test-results/tsukumo-secret-menu.png',timeout:120000});
 await page.locator('[data-menu-close]').tap();await page.locator('[data-menu-close]').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();
 await page.locator('#opening-resume:not([disabled])').waitFor({state:'visible',timeout:60000});const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.ok(saved.handled.includes(id));
 await page.locator('#opening-resume').tap();await page.locator('#game[data-cinema=done][data-zone=world]').waitFor({timeout:120000});assert.notEqual(await page.locator('#game').getAttribute('data-at'),id);
 console.log('set effect hidden, individual effect retained; suspended and resumed shell remains claimed; JS errors',errors);assert.deepEqual(errors,[]);
}catch(e){await page.screenshot({path:'test-results/moon-shell-failure.png'}).catch(()=>{});console.error(errors);throw e;}finally{await browser.close();}
