import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import * as S from '../../game/shop-transactions.mjs';
import {migrateInventory} from '../../game/inventory.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
import {shirotaeGrowth} from '../../game/shirotae-growth.mjs';
import {rubySegments} from '../../game/furigana.mjs';
const party=[{id:'hizuki',name:'緋月',base:heroGrowth(150)},{id:'shirotae',name:'白妙',base:shirotaeGrowth()}];
const state=(region,equipment=E.equipmentEmpty())=>({region,kind:'gear',money:300,equipment,party,vitals:migrateInventory({hp:42,mp:15,items:0})});
const early=['steel','indigo','guard'],wind=['windCutter','windArmor','azureGauntlet'],white=['windPinwheel','shrineSilk','knotBrace'];
test('the bridge village replaces starter equipment with a measured next-tier stock and keeps Shirotae gear',()=>{
 const v=S.shopTradeView(state('bridge-village'));assert.ok([...wind,...white].every(id=>v.goods.some(g=>g.id===id)));
 assert.ok(early.every(id=>S.shopTradeView(state('lake')).goods.some(g=>g.id===id)));
 assert.ok([...early,'earthBlade'].every(id=>S.shopTradeView(state('earth')).goods.some(g=>g.id===id)));
 for(let i=0;i<wind.length;i++){
  const g=v.goods.find(g=>g.id===wind[i]),old=E.GEAR_GOODS.find(g=>g.id===early[i]);assert.ok(g.bonus>old.bonus&&g.price>old.price);
  assert.equal(g.limits.hizuki,1);assert.equal(g.limits.shirotae,0);assert.equal(S.shopQuantityLimit(state('lake'),'buy',g.id,'bag'),0);
 }
 assert.equal(S.shopQuantityLimit(state('bridge-village'),'buy','steel','bag'),0);
});
test('previous gear remains owned, usable and sellable while replacing it with new gear changes actual stats',()=>{
 let e=E.gearPurchase(300,E.equipmentEmpty(),'steel').equipment;e=E.selectEquipment(e,'weapon','steel');
 let s=state('bridge-village',e);const before=E.equippedHero(150,e).atk;const bought=S.commitTrade(s,{mode:'buy',id:'windCutter',location:'hizuki'});
 assert.equal(bought.changed,true);assert.equal(bought.money,204);assert.equal(E.equippedHero(150,bought.equipment).atk,before);
 const after=S.equipTrade(bought,'hizuki','windCutter');assert.equal(after.changed,true);assert.equal(E.equippedHero(150,after.equipment).atk,before+5);
 assert.equal(E.equipmentAvailable(after.equipment,'steel'),1);assert.equal(S.shopQuantityLimit(after,'sell','steel','bag'),1);
 assert.equal(E.equipmentValid(after.equipment),true);assert.equal(S.equipTrade(after,'shirotae','windCutter').changed,false);
});
test('all kanji in next-tier gear names have readings',()=>{
 for(const id of wind){const g=E.GEAR_GOODS.find(g=>g.id===id);assert.ok(g,id);assert.equal(rubySegments(g.name).filter(([t,r])=>/[\p{Script=Han}]/u.test(t)&&!r).length,0,g.name);}
});
