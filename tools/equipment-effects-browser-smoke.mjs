// Exercise the production list renderers, without loading an unrelated 3D scene.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html');
const root=new URL('game/',base);
const html=fs.readFileSync(new URL('../game/index.html',import.meta.url),'utf8');
const dialog=html.match(/<dialog id="hero-status-panel"[\s\S]*?<\/dialog>/)[0];
const stylesheet=['style.css','shop-menu.css','menu-layer.css','exploration-menu.css'].map(f=>'<link rel="stylesheet" href="'+new URL(f,root)+'">').join('');
const common=`<script type="module">
 import {equipmentEmpty,grantEquipment,selectEquipment,TSUKUMO_PARTS} from '${new URL('equipment.mjs',root)}';
 import {migrateInventory} from '${new URL('inventory.mjs',root)}';
 import {installFurigana} from '${new URL('furigana.mjs',root)}';
 const party=[{id:'hizuki',name:'緋月',base:{level:3,atk:18,def:12,speed:16,spellPower:14}}];
 let equipment=equipmentEmpty();
 for(const id of ['leatherHands','cottonBrace','trailTabi',...Object.values(TSUKUMO_PARTS)])equipment=grantEquipment(equipment,id);
 for(const [slot,id] of Object.entries(TSUKUMO_PARTS))equipment=selectEquipment(equipment,slot,id);
 installFurigana(document);
`;
const field=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${stylesheet}${dialog}${common}
 import {renderEquipmentPage} from '${new URL('equipment-menu.mjs',root)}';
 const panel=document.querySelector('#hero-status-panel');
 panel.dataset.menuPage='equipment';
 const page=panel.querySelector('[data-field-page=equipment]');page.hidden=false;
 let selection={actor:'hizuki',slot:'hands',id:'leatherHands',overlay:true};
 function paint(){renderEquipmentPage(panel.querySelector('[data-equipment-body]'),{equipment,party,selection,onSelect:s=>{selection={...selection,...s};paint();},onEquip:({slot,id})=>{equipment=selectEquipment(equipment,slot,id);selection={...selection,overlay:false};paint();}});}
 paint();panel.showModal();</script></html>`;
const shop=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${stylesheet}
 <dialog id="room-service"><h2></h2><p data-details></p><p data-stats></p><p data-result></p><form method="dialog"><button>閉じる</button></form></dialog>${common}
 import {bindClassicShop} from '${new URL('shop-menu.mjs',root)}';
 import {shopTradeView,commitTrade,equipTrade} from '${new URL('shop-transactions.mjs',root)}';
 let s={kind:'gear',region:'earth',money:300,equipment,party,vitals:migrateInventory({hp:54,mp:19,items:2})};
 bindClassicShop(document.querySelector('#room-service'),{title:'兵具屋',read:()=>shopTradeView(s),commit:q=>(s=commitTrade(s,q)),equip:(a,i)=>(s=equipTrade(s,a,i))},()=>{})();
 </script></html>`;
const flat=async loc=>loc.evaluate(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt').forEach(r=>r.remove());return c.textContent;});
const noHidden=text=>assert.doesNotMatch(text,/セット特典|契り|追い撃ち|追い打ち|4部位|extraAttackChance|hiddenFortune/);
fs.mkdirSync('test-results',{recursive:true});
for(const [name,driver] of [['chromium',chromium],['webkit',webkit]]){
 if(process.env.SHOP_BROWSER&&process.env.SHOP_BROWSER!==name)continue;
 const browser=await driver.launch(name==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{}),ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const fixture=async(id,body)=>{const url=new URL('__gear-'+id+'.html',root).href;await page.route(url,r=>r.fulfill({contentType:'text/html; charset=utf-8',body}));await page.goto(url);};
  await fixture('field',field);
  const row=id=>page.locator('[data-equip-choice='+id+']');
  for(const [width,height] of [[393,852],[852,393]]){
   await page.setViewportSize({width,height});
   const cotton=row('cottonBrace'),leather=row('leatherHands');
   await cotton.waitFor();
   // Both effects must be readable on unselected candidate rows.
   assert.match(await flat(cotton),/水属性の被害を15%軽減/);
   assert.doesNotMatch(await flat(leather),/水属性/);
   assert.match(await flat(leather),/守備力 \+2/);
   noHidden(await flat(page.locator('.equip-candidates')));
   for(const r of [cotton,leather])assert.ok(await r.evaluate(e=>e.scrollWidth<=e.clientWidth+2&&e.scrollHeight<=e.clientHeight+2&&e.clientHeight>=42),'equipment row clips at '+width+'x'+height);
   await cotton.scrollIntoViewIfNeeded();await page.screenshot({path:`test-results/${name}-equip-effects-${width}x${height}.png`});
  }
  await row('cottonBrace').tap();await page.locator('[data-equip-confirm]').tap();assert.match(await flat(page.locator('[data-equip-slot=hands]')),/木綿の手甲/);
  await page.locator('[data-equip-slot=feet]').tap(); noHidden(await flat(page.locator('.equip-candidates')));
  await fixture('shop',shop);
  const pick=id=>page.locator('.classic-list [data-shop-action=pick][data-shop-value='+id+']');
  for(const [width,height] of [[393,852],[852,393]]){
   await page.setViewportSize({width,height});
   const earth=pick('earthBlade');await earth.waitFor();assert.match(await flat(earth),/大地属性/);
   assert.ok(await earth.evaluate(e=>e.scrollWidth<=e.clientWidth+2&&e.scrollHeight<=e.clientHeight+2),'shop effect row clips');
   await page.screenshot({path:`test-results/${name}-shop-effects-${width}x${height}.png`});
  }
  await page.locator('[data-shop-action=sell]').tap();
  assert.match(await flat(pick('cottonBrace')),/水属性の被害を15%軽減/);
  noHidden(await flat(page.locator('.classic-list')));
  assert.deepEqual(errors,[]);console.log(name,'public gear descriptions visible in equip and shop lists; hidden set stays hidden');
 }finally{await ctx.close();await browser.close();}
}
