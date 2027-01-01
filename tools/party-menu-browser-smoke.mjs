// Joined party regression: ordinary isolated suspend/resume, real taps and
// rotation at the existing game entry point. No in-game cheat or save changes.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {writeSuspend} from '../game/suspend.mjs';
import {equipmentEmpty} from '../game/equipment.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth} from '../game/shirotae-growth.mjs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
fs.mkdirSync('test-results',{recursive:true});
let saved;
const storage={setItem(_,value){saved=value},getItem(){return saved}};
const gear=equipmentEmpty();gear.bag.windPinwheel=1;
assert.ok(writeSuspend(storage,{zone:'bridge-village',x:186.6,z:118.2,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100,combatVitals:{hp:20,mp:10,items:2,inventory:{bag:{herb:1,spiritWater:1},held:{hizuki:{dumpling:2},shirotae:{},ainagi:{}}}},equipment:gear,windFlags:3,shirotaeProgress:{heart:8,hp:10,mp:15}}));
const h=heroGrowth(150),w=shirotaeGrowth(8),whiteRecovered=Math.min(w.hp,10+8+Math.floor(h.spellPower*.5)+Math.ceil(w.hp*.20));
const engines=[['chromium',chromium],['webkit',webkit]],selected=process.env.PARTY_ENGINE;
if(selected&&!engines.some(([name])=>name===selected))throw Error('Unsupported party browser '+selected);
for(const [name,engine] of (selected?engines.filter(([name])=>name===selected):engines)){

 const browser=await engine.launch(name==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{}),context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await context.addInitScript(data=>{if(!localStorage.getItem('hanachigiri:story:suspend'))localStorage.setItem('hanachigiri:story:suspend',data);},saved);
  await page.goto(base+'game/index.html?qa=1&graphics=balanced');
  await page.locator('#game[data-ready=true]').waitFor({timeout:120000});
  await page.locator('#opening-resume').tap();
  await page.locator('#game[data-zone=bridge-village]').waitFor({timeout:90000});
  const panel=page.locator('#hero-status-panel');
  const open=()=>page.locator('#hero-status-button').tap({timeout:90000});
  const choose=key=>panel.locator('[data-field-command='+key+']').tap();
  const back=()=>panel.locator('[data-menu-close]').tap();
  const status=key=>panel.locator('[data-field-page=status] [data-stat='+key+']').innerText();
  const select=actor=>panel.locator('[data-status-actor='+actor+']').tap();
  const magic=actor=>panel.locator('[data-magic-actor='+actor+']').tap();
  const cast=async(art,target)=>{await panel.locator('[data-magic-art='+art+']').tap();await panel.locator('[data-field-menu-cast]').tap();await panel.locator('[data-magic-target='+target+']').tap();};
  await open();
  // A subsequent choice must occupy a layer over the current page, not extend its scroll height.
  await choose('items');
  await panel.locator('[data-inventory-tab=bag]').tap();
  await panel.locator('[data-item-id=herb]').tap();
  const layerBounds=()=>panel.locator('.menu-body').boundingBox();
  const before=await layerBounds();
  await panel.locator('[data-inventory-transfer]').tap();
  const layer=panel.locator('[data-inventory-targets]');
  assert.equal(await layer.evaluate(e=>getComputedStyle(e).position),'absolute','recipient choices overlay the existing menu');
  assert.ok(await panel.locator('.inventory-scroll').evaluate(e=>e.inert),'underlying list cannot be operated');
  assert.deepEqual(await layerBounds(),before,'parent position and size are stable');
  await page.screenshot({path:'test-results/'+name+'-inventory-overlay-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await page.screenshot({path:'test-results/'+name+'-inventory-overlay-landscape.png'});
  await back();
  assert.equal(await layer.isVisible(),false);
  assert.equal(await panel.locator('[data-inventory-tab=bag]').getAttribute('aria-pressed'),'true');
  assert.ok(!await panel.locator('.inventory-scroll').evaluate(e=>e.inert));
  await page.setViewportSize({width:393,height:852});
  await back();
  const cardLabels=()=>panel.locator('.menu-vital.hp small').evaluateAll(nodes=>nodes.map(n=>[...n.childNodes].map(c=>c.nodeName==='RUBY'?c.firstChild.textContent:c.textContent).join('')));
  assert.deepEqual(await cardLabels(),['体力','体力']);
  await choose('status');assert.equal(await status('heart'),'150');
  await select('shirotae');
  assert.equal(await status('heart'),'8');assert.equal(await status('level'),String(w.level));
  assert.equal(await status('hp'),'10 / '+w.hp);assert.equal(await status('mp'),'15 / '+w.mp);
  assert.equal(await status('spellPower'),String(w.spellPower));
  assert.equal(await status('atk'),String(w.atk+2));assert.equal(await status('def'),String(w.def+2));
  assert.equal(await status('next'),String(w.next));
  assert.equal(await panel.locator('[data-status-actor]').count(),2);
  await page.screenshot({path:'test-results/'+name+'-party-strength-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  assert.deepEqual(await cardLabels(),['体力','体力']);
  await select('hizuki');assert.equal(await status('heart'),'150');await select('shirotae');assert.equal(await status('heart'),'8');
  await page.screenshot({path:'test-results/'+name+'-party-strength-landscape.png'});
  await back();await choose('equipment');await panel.locator('[data-equip-actor=shirotae]').tap();
  assert.ok((await panel.locator('[data-equip-slot=weapon]').innerText()).replace(/\s/g,'').includes('白紙'));
  assert.ok((await panel.locator('[data-equip-slot=armor]').innerText()).replace(/\s/g,'').includes('木綿'));
  await panel.locator('[data-equip-slot=weapon]').tap();
  assert.ok(await panel.locator('.equip-parts').evaluate(e=>e.inert));
  assert.equal(await panel.locator('.equip-candidates').evaluate(e=>getComputedStyle(e).position),'absolute');
  await page.screenshot({path:'test-results/'+name+'-equipment-overlay-landscape.png'});
  await page.setViewportSize({width:393,height:852});
  await page.screenshot({path:'test-results/'+name+'-equipment-overlay-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await panel.locator('[data-equip-choice=windPinwheel]').tap();await panel.locator('[data-equip-confirm]').tap();
  await back();await choose('status');await select('shirotae');assert.equal(await status('atk'),String(w.atk+7));
  await back();await choose('magic');await magic('shirotae');
  await panel.locator('[data-magic-art=spell]').tap();assert.ok(await panel.locator('[data-field-menu-cast]').isDisabled());
  await panel.locator('[data-magic-art=whiteHeal]').tap();await panel.locator('[data-field-menu-cast]').tap();
  assert.ok(await panel.locator('[data-magic-list]').evaluate(e=>e.inert));
  assert.equal(await panel.locator('[data-magic-targets]').evaluate(e=>getComputedStyle(e).position),'absolute');
  await page.screenshot({path:'test-results/'+name+'-magic-overlay-landscape.png'});
  await back();assert.equal(await panel.locator('[data-magic-targets]').isVisible(),false);
  assert.equal(await panel.locator('[data-magic-art=whiteHeal]').getAttribute('aria-pressed'),'true');
  await cast('whiteHeal','hizuki');await back();await choose('status');await select('hizuki');
  assert.equal(await status('hp'),(20+8+Math.floor(w.spellPower*.5))+' / '+h.hp);assert.equal(await status('mp'),'10 / '+h.mp);
  await select('shirotae');assert.equal(await status('mp'),'10 / '+w.mp);assert.equal(await status('hp'),'10 / '+w.hp);
  await back();await choose('magic');await magic('hizuki');await cast('heroCast','shirotae');await back();
  await choose('items');
  assert.equal(await panel.locator('[data-inventory-key]').isVisible(),false);
  assert.equal(await panel.locator('.inventory-actions').isVisible(),true);
  await panel.locator('[data-inventory-tab=key]').tap();
  assert.equal(await panel.locator('[data-inventory-key]').isVisible(),true);
  assert.equal(await panel.locator('[data-inventory-normal]').isVisible(),false);
  assert.equal(await panel.locator('.inventory-actions').isVisible(),false);
  const keys=panel.locator('[data-bond-instruments] > li');
  assert.equal(await keys.count(),2); // water harp and earth bell, no normal rows
  assert.equal(await panel.locator('[data-inventory-key] button').count(),0);
  await page.screenshot({path:'test-results/'+name+'-key-items-landscape.png'});
  await page.setViewportSize({width:393,height:852});
  assert.equal(await panel.locator('[data-inventory-tab=key]').getAttribute('aria-pressed'),'true');
  await page.screenshot({path:'test-results/'+name+'-key-items-portrait.png'});
  await page.setViewportSize({width:852,height:393});
  await panel.locator('[data-inventory-tab=bag]').tap();
  assert.equal(await panel.locator('[data-inventory-key]').isVisible(),false);
  assert.equal(await panel.locator('.inventory-actions').isVisible(),true);
  await panel.locator('[data-item-id=herb]').tap();await panel.locator('[data-inventory-transfer]').tap();await panel.locator('[data-inventory-destination=shirotae]').tap();
  await panel.locator('[data-inventory-tab=shirotae]').tap();await panel.locator('[data-item-id=herb]').tap();await panel.locator('[data-inventory-use]').tap();await panel.locator('[data-inventory-destination=shirotae]').tap();
  assert.equal(await panel.locator('[data-item-id=herb]').count(),0);
  await panel.locator('[data-inventory-tab=bag]').tap();await panel.locator('[data-item-id=spiritWater]').tap();await panel.locator('[data-inventory-use]').tap();await panel.locator('[data-inventory-destination=shirotae]').tap();
  await back();await choose('status');await select('shirotae');assert.equal(await status('hp'),whiteRecovered+' / '+w.hp);assert.equal(await status('mp'),w.mp+' / '+w.mp);
  await select('hizuki');assert.equal(await status('mp'),'5 / '+h.mp);
  await back();await choose('suspend');await panel.locator('#suspend').tap();await page.locator('#opening-resume').waitFor({state:'visible',timeout:60000});await page.locator('#opening-resume').tap();
  await open();await choose('status');await select('shirotae');assert.equal(await status('hp'),whiteRecovered+' / '+w.hp);assert.equal(await status('atk'),String(w.atk+7));assert.equal(await status('def'),String(w.def+2));assert.deepEqual(errors,[]);
  // The same party's battle UI must return to the first member and charge
  // the actual healer, while the debug session leaves the normal save intact.
  await page.setViewportSize({width:393,height:852});
  const originalSave=await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend'));
  // A joined party can return all the way to Sawane. Recreating the game
  // from its outside checkpoint must initialize Shirotae with the common
  // valley ground-height callback, not a missing map-specific stage.height.
  // Hold the hero asset to reproduce the loading-time title tap as well.
  const valleySave={...JSON.parse(originalSave),zone:'valley',x:5.44,z:-7.94,face:[0,-1]};delete valleySave.interior;
  await page.evaluate(data=>localStorage.setItem('hanachigiri:story:suspend',JSON.stringify(data)),valleySave);
  let releaseHero;const delayedHero=new Promise(resolve=>{releaseHero=resolve});
  const holdHero=async route=>{await delayedHero;await route.continue();};
  await page.route('**/hizuki-c2-mesh.bin',holdHero);
  // Sawane starts warming the sequential combat-pose bank after resume.
  // Register before navigating to Sawane, then await the last bank AND track
  // before deliberately leaving its document. WebKit can report an aborted
  // in-flight fetch on navigation as an access-control page error.
  const warmFinished=Promise.all(['victory-combat.bin','victory-track.json'].map(async file=>{
   const req=await page.waitForEvent('requestfinished',{predicate:r=>new URL(r.url()).pathname.endsWith('/combat/'+file),timeout:120000});
   const res=await req.response();assert.ok(res?.ok(),'Sawane warm-up completed: '+file);
  }));
  // The test must still fail if warm-up actually fails; attach a handler
  // immediately to avoid an unhandled rejection while doing the resume checks.
  warmFinished.catch(()=>{});
  try{
   await page.goto(base+'game/index.html?qa=1&graphics=balanced',{waitUntil:'domcontentloaded'});
   await page.locator('#opening-resume:not([disabled])').waitFor({timeout:120000});
   assert.notEqual(await page.locator('#game').getAttribute('data-ready'),'true');
   await page.locator('#opening-resume').tap();
   assert.ok(await page.locator('#opening-status').isVisible(),'queued choice gives visible feedback');
   releaseHero();
   await page.locator('#game[data-ready=true][data-zone=valley][data-cinema=done]').waitFor({timeout:120000});
   await page.waitForFunction(()=>{try{return JSON.parse(document.querySelector('#game').dataset.partyShirotae).ready===true;}catch{return false;}},{},{timeout:90000});
   assert.equal(await page.locator('#game').getAttribute('data-x'),'5.44');
   await page.screenshot({path:'test-results/'+name+'-party-sawane-resume.png'});
   await warmFinished;
   assert.deepEqual(errors,[]);
  }finally{releaseHero();await page.unroute('**/hizuki-c2-mesh.bin',holdHero);}
  await page.evaluate(data=>localStorage.setItem('hanachigiri:story:suspend',data),originalSave);
  await page.goto(base+'game/index.html?debug=1&enemy=frog&party=1&rank=9&roll=hit&qa=1&graphics=balanced');
  await page.locator('#debug-launch-button').tap({timeout:120000});
  await page.locator('#game[data-encounter-state=ready]').waitFor({timeout:120000});
  const battle=async()=>JSON.parse(await page.locator('#game').getAttribute('data-party-battle'));
  const move=id=>page.locator('[data-move='+id+']:not([hidden])').tap();
  const hud=await page.locator('#skirmish-vitals').evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent;});
  assert.equal((hud.match(/体 /g)||[]).length,2);assert.ok(!hud.includes('体力'));
  const initial=await battle();
  await move('guard');await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='white');
  await move('chooseBack');await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.partyBattle).picker==='hizuki');
  await move('guard');await move('guard');
  await page.waitForFunction(()=>document.querySelector('#game').dataset.encounterState==='ready'&&JSON.parse(document.querySelector('#game').dataset.partyBattle).turn>0,{},{timeout:120000});
  const damaged=await battle();
  assert.ok(damaged.hp<initial.hp||damaged.white<initial.white);
  await move('guard');await move('spells');await move('heal');
  if(await page.locator('[data-move=targetHizuki]').isVisible())await move(damaged.hp<initial.hp?'targetHizuki':'targetShirotae');
  await page.waitForFunction(before=>JSON.parse(document.querySelector('#game').dataset.partyBattle).whiteMP===before-5,damaged.whiteMP,{timeout:120000});
  const healed=await battle();assert.equal(healed.mp,damaged.mp);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hanachigiri:story:suspend')),originalSave);
  assert.deepEqual(errors,[]);
  console.log(name+' joined party: strength, equipment, two-way healing, own inventory, bag, suspend/resume, battle caster cost');
 }finally{await context.close();await browser.close();}
}
