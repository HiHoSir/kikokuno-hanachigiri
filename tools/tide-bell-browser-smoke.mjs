import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {MOON_SHELLS,TIDE_BELL_ID,tideBellSignal} from '../game/moon-shells.mjs';
import {KYUBI_REUNION_ID} from '../game/kyubi-shell-event.mjs';
import {writeSuspend,loadSuspend,saveKey} from '../game/suspend.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const ids=Object.keys(MOON_SHELLS),first=ids[0],target=MOON_SHELLS[ids[1]],state=checkpoint('world',target,2),bytes={};
state.handled.push(first,KYUBI_REUNION_ID,TIDE_BELL_ID);
const storage={setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null};assert(writeSuspend(storage,state));
const resumed=loadSuspend(storage);assert(tideBellSignal(resumed.handled,resumed.zone,resumed));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);fs.mkdirSync('screens',{recursive:true});
const wait=s=>page.locator(s).waitFor({timeout:120000}),text=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
try{
 await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},bytes);
 await page.goto('http://127.0.0.1:8896/game/?graphics=balanced&v=keyItems1',{waitUntil:'domcontentloaded'});await wait('#game[data-ready=true]');await page.locator('#opening-resume:not([disabled])').tap();await wait('#game[data-cinema=done][data-zone=world][data-hero="3d"]');
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=items]').tap();
 assert.equal(await page.locator('[data-inventory-normal]').isVisible(),true);
 assert.equal(await page.locator('[data-inventory-key]').isVisible(),false);
 assert.equal(await page.locator('.inventory-actions').isVisible(),true);
 await page.locator('[data-inventory-tab=key]').tap();
 assert.equal(await page.locator('[data-inventory-normal]').isVisible(),false);
 assert.equal(await page.locator('[data-inventory-key]').isVisible(),true);
 assert.equal(await page.locator('.inventory-actions').isVisible(),false);
 assert.equal(await page.locator('[data-inventory-tab=key]').getAttribute('aria-pressed'),'true');

 const bell=page.locator('[data-tide-bell=use]');await bell.scrollIntoViewIfNeeded();await bell.tap();assert.match(await text(page.locator('[data-menu-note]')),/かすかに鳴った/);
 await bell.tap();assert.match(await text(page.locator('[data-menu-note]')),/かすかに鳴った/);await page.screenshot({path:'screens/tide-bell-portrait.png'});
 await page.setViewportSize({width:852,height:393});await bell.scrollIntoViewIfNeeded();await bell.tap();assert.match(await text(page.locator('[data-menu-note]')),/かすかに鳴った/);await page.screenshot({path:'screens/tide-bell-landscape.png'});
 await page.locator('[data-menu-close]').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await wait('#opening-resume:not([disabled])');
 const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),saveKey('suspend',1)));
 assert.ok(saved.handled.includes(TIDE_BELL_ID));assert.equal(saved.handled.filter(id=>id===TIDE_BELL_ID).length,1);assert.equal(saved.handled.filter(id=>id.startsWith('moon-shell')).length,1);
 assert.deepEqual(errors,[]);console.log('permanent bell reacts to nearby unclaimed shell, repeated portrait/landscape use and suspend confirmed.');
}catch(e){console.error(e,errors);await page.screenshot({path:'screens/tide-bell-failure.png'}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
