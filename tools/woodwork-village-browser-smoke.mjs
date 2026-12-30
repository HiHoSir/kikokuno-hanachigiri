import {createRequire} from 'node:module';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkpoint} from './party-qa-fixtures.mjs';import {writeSuspend,saveKey} from '../game/suspend.mjs';import {WOODWORK_GATES,WOODWORK_VILLAGE} from '../game/woodwork-village-layout.mjs';import {toContinuousWorld} from '../game/wind-field-model.mjs';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const engine=process.env.WOODWORK_ENGINE==='webkit'?webkit:chromium;
const base=(process.env.MAP_TEST_URL||'http://127.0.0.1:8899/').replace(/\/$/,'');
const browser=await engine.launch(engine===chromium?{...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const makeSave=(zone,p)=>{const state=checkpoint(zone,p,2);state.windFlags=31;state.handled.push('wind-tengu');state.innerVesselDock='forest';const bytes={};assert(writeSuspend({getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v},state));return bytes;};
const errors=[];fs.mkdirSync('screens',{recursive:true});
const portrait={width:393,height:852},landscape={width:852,height:393},key=saveKey('suspend',1);
const shot=(page,name)=>page.screenshot({path:`screens/woodwork-${name}.png`});
const text=loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rp,rt').forEach(n=>n.remove());return c.textContent;});
async function open(name,viewport,zone,p,doTest){
 if(process.env.WOODWORK_CASE&&!process.env.WOODWORK_CASE.split(',').includes(name))return;
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1});const page=await context.newPage();page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message);});page.on('console',m=>{if(m.type()==='error')console.log(m.type(),m.text().slice(0,300));});page.setDefaultTimeout(120000);await context.addInitScript(bytes=>{for(const [k,v] of Object.entries(bytes))if(!localStorage.getItem(k))localStorage.setItem(k,v);},makeSave(zone,p));
 try{await page.goto(base+'/game/?qa=1&graphics=balanced&v=woodworkVillage1',{waitUntil:'domcontentloaded'});console.log(name,'navigated');await page.locator('#game[data-ready=true]').waitFor();console.log(name,'ready');await page.locator('#opening-resume:not([disabled])').tap();await page.locator(`#game[data-cinema=done][data-zone=${zone}][data-hero="3d"]`).waitFor();await page.waitForTimeout(800);console.log(name,'resumed');await doTest(page);}
 catch(e){console.error(name,e.message,errors);await shot(page,name+'-failure').catch(()=>{});throw e;}finally{await context.close();}
}
async function move(page,key,ms=800){await page.keyboard.down(key);await page.waitForTimeout(ms);await page.keyboard.up(key);}
async function cross(page,key,target,limit=130){const g=page.locator('#game');await page.keyboard.down(key);try{for(let i=0;i<limit;i++){if(await g.getAttribute('data-zone')===target)return;await page.waitForTimeout(250);if(i%8===0)console.log('cross',target,i,await g.getAttribute('data-hero-x'),await g.getAttribute('data-hero-z'));}throw Error('Did not reach '+target);}finally{await page.keyboard.up(key);}}
try {
 await open('portrait',portrait,'woodwork-village',{x:-6.3,z:0},async page=>{await page.locator('#game[data-road-residents="3"]').waitFor();await shot(page,'portrait');await page.keyboard.press('e');const story=page.locator('#story');await story.waitFor();assert.ok((await text(page.locator('#speaker'))).includes('木こり'));await shot(page,'dialogue');for(let i=0;i<4;i++){await page.waitForTimeout(250);await page.keyboard.press('e');}await story.waitFor({state:'hidden'});await page.locator('#hero-status-button').tap();await page.locator('[data-field-command=suspend]').tap();await page.locator('#suspend').tap();await page.locator('#opening-resume:not([disabled])').waitFor();const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));assert.ok(saved.handled.includes('woodwork-intro'));assert.equal(saved.zone,'woodwork-village');assert.equal(saved.windFlags,31);});
 await open('landscape',landscape,'woodwork-village',{x:0,z:0},async page=>{await page.locator('#game[data-road-residents="3"]').waitFor();await shot(page,'landscape');});
 await open('exit',landscape,'woodwork-village',WOODWORK_GATES[0].inside,async page=>{await cross(page,'ArrowLeft','world');await shot(page,'field-west');});
 const gate=WOODWORK_GATES[0];await open('entry',landscape,'world',toContinuousWorld({x:gate.field.x-.70,z:gate.field.z+.27}),async page=>{await cross(page,'ArrowRight','woodwork-village');await shot(page,'entry');});
 const door=WOODWORK_VILLAGE.plots.find(b=>b.id==='woodwork-shop').door;await open('workshop',landscape,'woodwork-village',{x:door.x-.2,z:door.front+.93},async page=>{await page.keyboard.down('ArrowUp');try{for(let i=0;i<80&&!await page.locator('.lake-room[open]').count();i++)await page.waitForTimeout(250);}finally{await page.keyboard.up('ArrowUp');}await page.locator('.lake-room[data-transition=ready][data-in-room]').waitFor({timeout:90000});await page.waitForTimeout(600);await shot(page,'workshop');});
 assert.deepEqual(errors,[]);console.log('woodwork actual game portrait/landscape/dialogue/suspend/entry/exit/workshop verified');
}finally{await browser.close();}
