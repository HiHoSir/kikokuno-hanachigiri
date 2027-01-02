// The real shop renderer and the exact room stylesheet, in a lightweight DOM
// fixture: catch narrow/short iPhone viewports, long inventories, ruby and
// scroll position loss without loading a second 3D scene for every viewport.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL('.',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html');
const room=fs.readFileSync(new URL('../game/runtime/lake-interior-3d/index.html',import.meta.url),'utf8'),style=room.match(/<style>[\s\S]*?<\/style>/)[0];
const fixture=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${style}<link rel="stylesheet" href="${new URL('game/menu-layer.css',base)}"><link rel="stylesheet" href="${new URL('game/shop-menu.css',base)}"><dialog id="room-service"><h2></h2><p data-details></p><p data-stats></p><div data-gear-goods hidden></div><p data-result></p><form method="dialog"><button autofocus>閉じる</button></form></dialog><script type="module">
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
    const action=(a,v)=>page.locator('[data-shop-action='+a+']'+(v!==undefined?('[data-shop-value='+JSON.stringify(String(v))+']'):''));
    await action('category','all').waitFor();assert.match(await page.locator('.classic-range').innerText(),/20/);await action('compare','shirotae').tap();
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
    const initialRange=await page.locator('.classic-range').innerText();assert.match(initialRange,/20/);console.log(name,width+'x'+height,'gear range',initialRange.replace(/\n/g,' '));
    const detail=await page.locator('.classic-detail').evaluate(e=>({height:e.clientHeight,scrollHeight:e.scrollHeight}));assert.ok(detail.height>=65,'comparison pane collapsed');await page.screenshot({path:`test-results/${name}-shop-${width}x${height}.png`});
    const originalList=await list.elementHandle(),bounds=await page.locator('.classic-shop-root').boundingBox();
    await action('purchase','equip').tap();
    assert.equal(await list.count(),1,'confirmation must keep the shop list mounted');
    assert.ok(await originalList.evaluate(e=>e.isConnected),'same stock DOM retained');
    assert.equal(await page.locator('.classic-shop-overlay').evaluate(e=>getComputedStyle(e).position),'absolute');
    assert.ok(await originalList.evaluate(e=>Boolean(e.closest('[inert]'))));
    assert.deepEqual(await page.locator('.classic-shop-root').boundingBox(),bounds);
    await page.screenshot({path:`test-results/${name}-shop-confirm-${width}x${height}.png`});
    await page.locator('.classic-shop-overlay [data-shop-action=back]').tap();
    assert.ok(await originalList.evaluate(e=>e.isConnected),'cancel restores the exact list');
    assert.equal(await action('pick','knotBrace').getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('.classic-wallet').innerText(),/300/);
    await action('purchase','equip').tap();await action('yes').tap();assert.match(await page.locator('.classic-prompt').innerText(),/装備/);await action('continue').tap();assert.equal(await action('compare','shirotae').getAttribute('aria-pressed'),'true');assert.equal(await action('pick','knotBrace').getAttribute('aria-pressed'),'true');assert.equal(await action('category','all').getAttribute('aria-pressed'),'true');assert.match(await page.locator('.classic-wallet').innerText(),/274/);
    if(before>5)assert.ok(await list.evaluate(e=>e.scrollTop)>5,'post-purchase scroll preserved');
    await action('category','weapon').tap();assert.equal(await list.locator('button').count(),6);
    await action('pick','windCutter').tap();assert.equal(await action('purchase','equip').isDisabled(),true);assert.equal(await action('purchase','bag').isDisabled(),false);
    await action('purchase','bag').tap();await action('back').count().then(async n=>{if(n)await action('back').tap();});assert.match(await page.locator('.classic-wallet').innerText(),/274/);assert.deepEqual(errors,[]);
    const tea=fixture.replace("kind:'gear'","kind:'item'").replace("title:'橋守の兵具屋'","title:'茶店',rest:()=>{s={...s,money:s.money-6};return '体力と技が回復しました。';},restDescription:'お茶 6両（体力を30、技を8回復）'");
    const teaUrl=new URL('__tea-layout-fixture.html',base).href;await page.route(teaUrl,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:tea}));await page.goto(teaUrl);
    await action('owner','bag').tap();await action('pick','herb').tap();await action('add','1').tap();assert.match(await page.locator('.classic-quantity-value').innerText(),/2/);
    const teaRange=await page.locator('.classic-range').innerText();assert.match(teaRange,/5/);console.log(name,width+'x'+height,'tea range',teaRange.replace(/\n/g,' '));
    await page.screenshot({path:`test-results/${name}-tea-${width}x${height}.png`});
    await action('purchase').tap();await action('yes').tap();await action('continue').tap();assert.match(await page.locator('.classic-wallet').innerText(),/284/);assert.match(await page.locator('.classic-detail').innerText(),/2.*個/s);
    await action('sell').tap();await action('sell-location','bag').tap();await action('pick','herb').tap();await action('purchase').tap();assert.ok(await page.locator('.classic-shop-overlay').isVisible());assert.ok(await list.evaluate(e=>Boolean(e.closest('[inert]'))));await page.screenshot({path:`test-results/${name}-shop-sell-confirm-${width}x${height}.png`});await action('yes').tap();await action('continue').tap();assert.match(await page.locator('.classic-wallet').innerText(),/288/);
    await action('rest').tap();assert.ok(await page.locator('.classic-shop-overlay').isVisible());await action('yes').tap();await action('continue').tap();assert.match(await page.locator('.classic-wallet').innerText(),/282/);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  }
 }finally{await browser.close();}
}
console.log('Shop layout: '+(process.env.SHOP_BROWSER??'Chromium/WebKit')+', 5 iPhone portrait/landscape sizes, actual ruby/shop transaction and preserved scroll passed.');

await import('./equipment-effects-browser-smoke.mjs');
