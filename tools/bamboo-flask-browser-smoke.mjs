import {createRequire} from 'node:module';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';
import {MOON_SHELLS,TIDE_BELL_ID} from '../game/moon-shells.mjs';
import {KYUBI_REUNION_ID,BAMBOO_FLASK_ID} from '../game/kyubi-shell-event.mjs';
import {writeSuspend,saveKey} from '../game/suspend.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth} from '../game/shirotae-growth.mjs';
const {chromium}=createRequire(import.meta.url)('playwright'),ids=Object.keys(MOON_SHELLS),p=MOON_SHELLS[ids[1]],state=checkpoint('world',p,2),bytes={};
state.combatVitals.hp=1;state.combatVitals.items=2;state.combatVitals.inventory={bag:{herb:2,spiritWater:1},held:{hizuki:{dumpling:2,herb:3,medicine:1,guardCharm:2},shirotae:{herb:1},ainagi:{}}};state.shirotaeProgress.hp=1;state.handled.push(ids[0],KYUBI_REUNION_ID,TIDE_BELL_ID,BAMBOO_FLASK_ID);
const key=saveKey('suspend',1);
assert(writeSuspend({setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null},state));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);fs.mkdirSync('screens',{recursive:true});
const wait=s=>page.locator(s).waitFor(),text=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
try{
 await ctx.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},bytes);
 await page.goto('http://127.0.0.1:8898/game/?graphics=balanced&v=keyItems1',{waitUntil:'domcontentloaded'});await wait('#game[data-ready=true]');await page.locator('#opening-resume:not([disabled])').tap();await wait('#game[data-cinema=done][data-zone=world][data-hero="3d"]');
 await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=items]').tap();
 assert.equal(await page.locator('[data-inventory-normal]').isVisible(),true);
 assert.equal(await page.locator('[data-inventory-key]').isVisible(),false);
 assert.equal(await page.locator('.inventory-actions').isVisible(),true);
 assert.match(await text(page.locator('[data-stat=items]')),/8\/8/);
 await page.screenshot({path:'screens/key-items-ordinary-portrait.png'});
 await page.locator('[data-inventory-tab=key]').tap();
 assert.equal(await page.locator('[data-inventory-normal]').isVisible(),false);
 assert.equal(await page.locator('[data-inventory-key]').isVisible(),true);
 assert.equal(await page.locator('.inventory-actions').isVisible(),false);
 assert.equal(await page.locator('[data-inventory-tab=key]').getAttribute('aria-pressed'),'true');

 await page.screenshot({path:'screens/key-items-tab-portrait.png'});
 const hero=page.locator('[data-bamboo-flask=hizuki]'),white=page.locator('[data-bamboo-flask=shirotae]');
 const heal=async (button,name,amount)=>{await page.locator('[data-bamboo-flask-open]').tap();await button.scrollIntoViewIfNeeded();await button.tap();assert.ok((await text(page.locator('[data-menu-note]'))).includes(name+'の体力が '+amount+' 回復した。'));};
 await heal(hero,'緋月',15);await heal(hero,'緋月',15);await page.screenshot({path:'screens/bamboo-flask-portrait.png'});
 await page.setViewportSize({width:852,height:393});await page.locator('.inventory-scroll').evaluate(el=>el.scrollTop=0);await page.screenshot({path:'screens/key-items-tab-landscape.png'});await heal(white,'白妙',15);await page.screenshot({path:'screens/bamboo-flask-landscape.png'});
 await page.locator('[data-inventory-tab=bag]').tap();assert.equal(await page.locator('[data-inventory-key]').isVisible(),false);assert.equal(await page.locator('[data-inventory-normal]').isVisible(),true);assert.equal(await page.locator('.inventory-actions').isVisible(),true);await page.locator('[data-menu-close]').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await wait('#opening-resume:not([disabled])');
 const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));assert.equal(saved.combatVitals.hp,31);assert.deepEqual(saved.combatVitals.inventory,JSON.parse(bytes[key]).combatVitals.inventory);assert.equal(saved.shirotaeProgress.hp,16);assert.equal(saved.combatVitals.mp,state.combatVitals.mp);assert.equal(saved.shirotaeProgress.mp,state.shirotaeProgress.mp);assert.equal(saved.handled.filter(x=>x===BAMBOO_FLASK_ID).length,1);assert.ok(saved.handled.includes(TIDE_BELL_ID));assert.deepEqual(errors,[]);console.log('fixed 15 each use in both orientations; both party members and persisted ownership verified');
}catch(e){console.error(e,errors);await page.screenshot({path:'screens/bamboo-flask-failure.png'}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
