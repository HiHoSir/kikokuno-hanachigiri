// The real shop renderer and the exact room stylesheet, in a lightweight DOM
// fixture: catch narrow/short iPhone viewports, long inventories, ruby and
// scroll position loss without loading a second 3D scene for every viewport.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html');
const room=fs.readFileSync(new URL('../prototypes/current/dist/lake-interior-3d/index.html',import.meta.url),'utf8'),style=room.match(/<style>[\s\S]*?<\/style>/)[0];
const fixture=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${style}<link rel="stylesheet" href="${new URL('game/shop-menu.css',base)}"><dialog id="room-service"><h2></h2><p data-details></p><p data-stats></p><div data-gear-goods hidden></div><p data-result></p><form method="dialog"><button autofocus>閉じる</button></form></dialog><script type="module">
import {bindClassicShop} from '${new URL('game/shop-menu.mjs',base)}';import {shopTradeView,commitTrade,equipTrade} from '${new URL('game/shop-transactions.mjs',base)}';import {equipmentEmpty} from '${new URL('game/equipment.mjs',base)}';import {migrateInventory} from '${new URL('game/inventory.mjs',base)}';import {installFurigana} from '${new URL('game/furigana.mjs',base)}';
let s={kind:'gear',region:'bridge-village',money:300,equipment:equipmentEmpty(),vitals:migrateInventory({hp:42,mp:15,items:0}),party:[{id:'hizuki',name:'緋月',base:{level:9,atk:36,def:23,speed:28,spellPower:25}},{id:'shirotae',name:'白妙',base:{level:1,atk:9,def:7,speed:12,spellPower:16}}]};installFurigana(document);bindClassicShop(document.querySelector('#room-service'),{title:'橋守の兵具屋',read:()=>shopTradeView(s),commit:r=>(s=commitTrade(s,r)),equip:(a,i)=>(s=equipTrade(s,a,i))},()=>{})();</script>`;
fs.mkdirSync('test-results',{recursive:true});
for(const [name,kind] of [['chromium',chromium],['webkit',webkit]]){
 if(process.env.SHOP_BROWSER&&process.env.SHOP_BROWSER!==name)continue;
 const browser=await kind.launch(name==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
 try{
  for(const [width,height] of [[402,874],[393,650],[375,667],[874,402],[844,320]]){
   const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   try{
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const url=new URL('__shop-layout-fixture.html',base).href;await page.route(url,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}));await page.goto(url);
    const action=(a,v)=>page.locator('[data-shop-action='+a+']'+(v?'[data-shop-value='+v+']':''));
    await action('buy').tap();
    const list=page.locator('.classic-list');await list.locator('button').last().scrollIntoViewIfNeeded();
    const before=await list.evaluate(e=>e.scrollTop);await action('pick','knotBrace').tap();
    const check=await page.evaluate(()=>{
     const dlg=document.querySelector('#room-service'),footer=document.querySelector('.classic-actions'),content=document.querySelector('.classic-content'),list=document.querySelector('.classic-list');
     const rows=[...list.querySelectorAll('.classic-row')];const failures=rows.filter(e=>e.scrollHeight>e.clientHeight+2||e.getBoundingClientRect().height<44).map(e=>e.dataset.shopValue);
     const r=dlg.getBoundingClientRect(),f=footer.getBoundingClientRect(),c=content.getBoundingClientRect();
     return {failures,footVisible:f.bottom<=r.bottom+1&&f.top>=c.bottom-1&&f.bottom<=innerHeight&&f.top>=0,listScroll:list.scrollTop};
    });
    assert.deepEqual(check.failures,[],`${name} ${width}x${height} row content overlaps`);assert.ok(check.footVisible,`${name} ${width}x${height} footer clipped`);
    if(before>5)assert.ok(check.listScroll>5,`${name} ${width}x${height} selection must not reset scroll`);
    await page.screenshot({path:`test-results/${name}-shop-${width}x${height}.png`});
    await action('next').tap();assert.equal(await action('target','hizuki').isDisabled(),true);await action('target','shirotae').tap();await action('next').tap();await action('yes').tap();await action('equip-yes').tap();assert.match(await page.locator('.classic-prompt').innerText(),/装備/);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  }
 }finally{await browser.close();}
}
console.log('Shop layout: '+(process.env.SHOP_BROWSER??'Chromium/WebKit')+', 5 iPhone portrait/landscape sizes, actual ruby/shop transaction and preserved scroll passed.');
