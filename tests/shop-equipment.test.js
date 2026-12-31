import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../game/equipment.mjs';

test('old saves keep worn equipment and do not make it available twice',()=>{
 const old={bag:{steel:1,guard:1},equipped:{weapon:'steel',armor:null,hands:null}};
 assert.equal(E.equipmentValid(old),true);
 const copied=E.equipmentCopy(old);
 assert.equal(copied.equipped.weapon,'steel');
 assert.equal(E.equipmentAvailable(copied,'steel'),0);
 assert.equal(E.equipmentAvailable(copied,'guard'),1);
 assert.equal(E.equipmentValid(copied),true);
 assert.deepEqual(E.equipmentCopy(copied),copied);
});

test('exclusive gear cannot be worn by another member; one shared treasure cannot be assigned twice',()=>{
 const bought=E.gearPurchase(100,E.equipmentEmpty(),'guard',2);
 assert.equal(bought.money,52);
 const a=E.selectEquipment(bought.equipment,'hands','guard','hizuki');
 assert.equal(E.equipmentAvailable(a,'guard'),1);
 assert.equal(E.selectEquipment(a,'hands','guard','shirotae'),null);
 assert.equal(E.selectEquipment(a,'hands','guard','ainagi'),null);
 const treasure=E.grantEquipment(a,'stoneBrace');
 const b=E.selectEquipment(treasure,'charm','stoneBrace','shirotae');
 assert.equal(E.equipmentActorSlots(b,'shirotae').charm,'stoneBrace');
 assert.equal(E.equipmentAvailable(b,'stoneBrace'),0);
 assert.equal(E.selectEquipment(b,'charm','stoneBrace','hizuki'),null);
 assert.equal(E.equipmentValid(b),true);
 assert.equal(E.equipmentValid({...b,equipped:{...b.equipped,charm:'stoneBrace'}}),false);
});

test('a worn item cannot be sold; an unequipped copy can',()=>{
 const bought=E.gearPurchase(100,E.equipmentEmpty(),'guard',2);
 const worn=E.selectEquipment(bought.equipment,'hands','guard');
 const sale=E.gearSale(bought.money,worn,'guard',1);
 assert.equal(sale.money,64);
 assert.equal(sale.equipment.bag.guard,1);
 assert.equal(sale.equipment.equipped.hands,'guard');
 assert.equal(E.gearSale(sale.money,sale.equipment,'guard',1).changed,false);
 const treasure=E.grantEquipment(sale.equipment,'stoneBrace');
 assert.equal(E.gearSale(sale.money,treasure,'stoneBrace',1).changed,false);
});

test('preview compares replacement not raw bonus and attributes the stats to one actor',()=>{
 const initial=E.grantEquipment(E.equipmentEmpty(),'cottonBrace');
 const withOld=E.selectEquipment(initial,'hands','cottonBrace');
 const base={atk:20,def:10,speed:12,spellPower:17};
 const preview=E.previewGear(base,withOld,'guard','hizuki');
 assert.equal(preview.current.def,12);
 assert.equal(preview.next.def,13);
 assert.equal(preview.next.def-preview.current.def,1);
 assert.equal(E.equippedActor(base,withOld,'shirotae').def,10);
 assert.equal(E.equipmentValid(withOld),true);
});

test('gear purchase rejects noninteger quantities and insufficient cash without loss',()=>{
 const state=E.equipmentEmpty();
 for(const n of [0,-1,1.5,NaN,100]) {
  const r=E.gearPurchase(100,state,'steel',n);
  assert.equal(r.changed,false);
  assert.deepEqual(r.equipment,state);
  assert.equal(r.money,100);
 }
 assert.equal(E.gearPurchase(47,state,'steel',1).changed,false);
 assert.equal(E.gearPurchase(100,state,'stoneBrace',1).changed,false);
});

import * as I from '../game/inventory.mjs';
import * as S from '../game/shop-transactions.mjs';
const party=[{id:'hizuki',name:'緋月',base:{hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10,level:1}},{id:'shirotae',name:'白妙',base:{hp:30,mp:18,atk:8,def:7,speed:9,spellPower:18,level:1}}];
const state=(partyOverride=party)=>({money:100,vitals:I.migrateInventory({hp:42,mp:15,items:2}),equipment:E.equipmentEmpty(),party:partyOverride,kind:'item',region:'lake'});
test('consumables bought directly into personal carried items; no other owner changes',()=>{
 const s=state(),result=S.commitTrade(s,{mode:'buy',id:'herb',quantity:2,location:'shirotae'});
 assert.equal(result.changed,true);
 assert.equal(result.money,84);
 assert.equal(I.countItem(result.vitals,'shirotae','herb'),2);
 assert.equal(I.countItem(result.vitals,'bag','herb'),0);
 assert.equal(result.vitals.items,2);
 assert.equal(s.money,100);
 assert.equal(I.countItem(s.vitals,'shirotae','herb'),0);
});

test('purchase rejects absent actor, invalid quantity, unaffordable and full inventory atomically',()=>{
 const s=state(party.slice(0,1));
 for(const request of [
  {mode:'buy',id:'herb',quantity:1,location:'shirotae'},
  {mode:'buy',id:'herb',quantity:-1,location:'bag'},
  {mode:'buy',id:'herb',quantity:13,location:'bag'},
  {mode:'buy',id:'herb',quantity:7,location:'hizuki'},
  {mode:'buy',id:'medicine',quantity:1,location:'bag'},
 ]) {
  const result=S.commitTrade(s,request);
  assert.equal(result.changed,false);
  assert.equal(result.money,s.money);
  assert.deepEqual(result.vitals,s.vitals);
 }
 assert.equal(S.shopQuantityLimit(s,'buy','herb','hizuki'),6);
 assert.equal(S.shopQuantityLimit(s,'buy','herb','shirotae'),0);
});

test('selling from one member pays half price and preserves legacy dumpling mirror',()=>{
 const s=state();
 const sold=S.commitTrade(s,{mode:'sell',id:'dumpling',quantity:1,location:'hizuki'});
 assert.equal(sold.money,108);
 assert.equal(sold.vitals.items,1);
 assert.equal(I.countItem(sold.vitals,'hizuki','dumpling'),1);
 assert.equal(S.commitTrade(s,{mode:'sell',id:'dumpling',quantity:1,location:'bag'}).changed,false);
});

test('trade menu view exposes active party, regional stock and per-person replacement comparisons',()=>{
 const s={...state(),kind:'gear',region:'bridge-village'};
 const v=S.shopTradeView(s),g=v.goods.find(x=>x.id==='windCutter'),pin=v.goods.find(x=>x.id==='windPinwheel');
 assert.equal(g.price,96);
 assert.equal(v.party.length,2);
 assert.equal(g.comparisons.hizuki.next.atk,27);
 assert.equal(g.comparisons.shirotae,null);
 assert.equal(pin.comparisons.shirotae.next.atk,15);
 const bought=S.commitTrade(s,{mode:'buy',id:'windPinwheel',quantity:1,location:'shirotae'});
 assert.equal(bought.money,42);
 assert.equal(E.equipmentAvailable(bought.equipment,'windPinwheel'),1);
 // Buying alone does not equip until a separate affirmative reply.
 assert.equal(E.equipmentActorSlots(bought.equipment,'shirotae').weapon,null);
 const equipped=S.equipTrade({...s,equipment:bought.equipment,money:bought.money},'shirotae','windPinwheel');
 assert.equal(E.equipmentActorSlots(equipped.equipment,'shirotae').weapon,'windPinwheel');
 assert.equal(E.equipmentActorSlots(equipped.equipment,'hizuki').weapon,null);
 assert.equal(S.equipTrade({...s,equipment:bought.equipment},'ainagi','windPinwheel').changed,false);
});

import {createShopFlow} from '../game/shop-menu.mjs';
test('shop flow does not transact until explicit final yes and stale yes cannot pay twice',()=>{
 let data={...state(),kind:'gear'},calls=0;
 const flow=createShopFlow({read:()=>S.shopTradeView(data),commit:req=>{calls++;const result=S.commitTrade(data,req);data=result;return result;},equip:(actor,id)=>{const result=S.equipTrade(data,actor,id);data=result;return result;}});
 flow.dispatch('buy');flow.dispatch('pick','steel');flow.dispatch('next');
 assert.equal(flow.state.screen,'target');
 flow.dispatch('target','hizuki');flow.dispatch('next');
 assert.equal(flow.state.screen,'confirm');
 assert.equal(calls,0);
 flow.dispatch('back');assert.equal(calls,0);
 flow.dispatch('next');flow.dispatch('yes');flow.dispatch('yes');
 assert.equal(calls,1);
 assert.equal(flow.state.screen,'equip');
 assert.equal(data.money,52);
 flow.dispatch('equip-yes');
 assert.equal(data.equipment.equipped.weapon,'steel');
 assert.equal(flow.state.screen,'result');
});
test('shopping quantity respects the selected owner and can cancel without changing inventory',()=>{
 let data=state(),calls=0;
 const flow=createShopFlow({read:()=>S.shopTradeView(data),commit:req=>{calls++;data=S.commitTrade(data,req);return data;}});
 flow.dispatch('buy');flow.dispatch('pick','herb');flow.dispatch('next');flow.dispatch('target','hizuki');flow.dispatch('next');
 assert.equal(flow.state.screen,'quantity');
 for(let i=0;i<15;i++)flow.dispatch('add',1);
 assert.equal(flow.state.quantity,6);
 flow.dispatch('back');flow.dispatch('back');
 assert.equal(calls,0);assert.equal(data.money,100);
});

import {rubySegments} from '../game/furigana.mjs';
test('common shop terminology uses appropriate ruby readings',()=>{
 const han=/[\p{Script=Han}々〆]/u;
 for(const phrase of ['売却不可','変更先','取引後の所持金','購入後の所持金','数量を選ぶ','合計','最大','1 個','足','お守り','装備の候補','持てる数','持ち物を確かめてください。']){
  assert.equal(rubySegments(phrase).filter(([t,r])=>han.test(t)&&!r).length,0,phrase);
 }
 assert.deepEqual(rubySegments('足'),[['足','あし']]);
 assert.deepEqual(rubySegments('売却不可'),[['売却','ばいきゃく'],['不可','ふか']]);
});

import * as P from '../game/equipment-menu.mjs';
test('equipment page limits current members and previews a selected slot without equipping',()=>{
 const s=E.grantEquipment(E.equipmentEmpty(),'stoneBrace');
 const view=P.equipmentPageView(s,party,{actor:'shirotae',slot:'charm',id:'stoneBrace'});
 assert.equal(view.actor.id,'shirotae');
 assert.equal(view.selected.id,'stoneBrace');
 assert.equal(view.worn.charm,null);
 assert.equal(view.comparison.next.def,12);
 assert.equal(view.comparison.next.speed,9);
 assert.deepEqual(E.equipmentCopy(s),s);
 const absent=P.equipmentPageView(s,party.slice(0,1),{actor:'shirotae',slot:'charm',id:'stoneBrace'});
 assert.equal(absent.actor.id,'hizuki');
 assert.equal(absent.comparison.next.def,14);
});

test('transfer targets include only other active members and the bag with room for the item',()=>{
 const s=state();
 assert.deepEqual(P.inventoryTransferTargets(s.vitals,party,'bag','herb'),['hizuki','shirotae']);
 assert.deepEqual(P.inventoryTransferTargets(s.vitals,party.slice(0,1),'hizuki','dumpling'),['bag']);
 const full=I.grantItemTo(s.vitals,'shirotae','herb',8);
 assert.deepEqual(P.inventoryTransferTargets(full,party,'hizuki','dumpling'),['bag']);
});
import {writeSuspend,loadSuspend} from '../game/suspend.mjs';
test('equipment and inventory of distinct party members round trip through the existing save format',()=>{
 const initial=state();
 const first=E.gearPurchase(initial.money,initial.equipment,'guard',1);
 const purchase=E.gearPurchase(first.money,first.equipment,'knotBrace',1);
 const ekip=E.selectEquipment(E.selectEquipment(purchase.equipment,'hands','guard'),'hands','knotBrace','shirotae');
 const v=I.grantItemTo(initial.vitals,'shirotae','herb',2);
 const map=new Map(),store={getItem:key=>map.get(key)??null,setItem:(key,val)=>map.set(key,val)};
 const save={zone:'valley',x:-4.08,z:17.14,face:[0,1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false,
  money:purchase.money,equipment:ekip,combatVitals:v};
 assert.equal(writeSuspend(store,save),true);
 const r=loadSuspend(store);
 assert.deepEqual(r.equipment,ekip);
 assert.deepEqual(r.combatVitals.inventory,v.inventory);
});

test('compact gear selection retains buyer and category, confirms once, then resumes browsing',()=>{
 let data={...state(),kind:'gear',region:'bridge-village',money:300},calls=0;
 const flow=createShopFlow({read:()=>S.shopTradeView(data),commit:req=>(calls++,data=S.commitTrade(data,req)),equip:(a,id)=>(data=S.equipTrade(data,a,id))});
 flow.dispatch('buy');flow.dispatch('compare','shirotae');flow.dispatch('category','feet');flow.dispatch('pick','clothTabi');
 assert.equal(flow.state.compareActor,'shirotae');assert.equal(flow.state.category,'feet');
 assert.equal(flow.dispatch('purchase','equip'),true);assert.equal(flow.state.location,'shirotae');assert.equal(calls,0);
 flow.dispatch('back');assert.equal(flow.state.screen,'list');assert.equal(flow.state.id,'clothTabi');
 flow.dispatch('purchase','equip');flow.dispatch('yes');flow.dispatch('yes');
 assert.equal(calls,1);assert.equal(data.money,258);assert.equal(E.equipmentActorSlots(data.equipment,'shirotae').feet,'clothTabi');
 flow.dispatch('continue');assert.equal(flow.state.screen,'list');assert.equal(flow.state.category,'feet');assert.equal(flow.state.compareActor,'shirotae');assert.equal(flow.state.id,'clothTabi');
 flow.dispatch('category','all');flow.dispatch('pick','windCutter');assert.equal(flow.state.compareActor,'shirotae');assert.equal(flow.dispatch('purchase','equip'),false);
 assert.equal(flow.dispatch('purchase','bag'),true);flow.dispatch('yes');assert.equal(data.money,162);assert.equal(E.equipmentAvailable(data.equipment,'windCutter'),1);
});
test('compact consumable widgets select owner, quantity, confirm and repeat without reset',()=>{
 let data=state(),calls=0;
 const flow=createShopFlow({read:()=>S.shopTradeView(data),commit:req=>(calls++,data=S.commitTrade(data,req))});
 flow.dispatch('buy');flow.dispatch('pick','herb');flow.dispatch('owner','shirotae');flow.dispatch('add',2);
 assert.equal(flow.state.quantity,3);assert.equal(flow.dispatch('purchase'),true);assert.equal(calls,0);
 flow.dispatch('yes');flow.dispatch('yes');assert.equal(calls,1);assert.equal(data.money,76);assert.equal(I.countItem(data.vitals,'shirotae','herb'),3);
 flow.dispatch('continue');assert.equal(flow.state.screen,'list');assert.equal(flow.state.location,'shirotae');assert.equal(flow.state.id,'herb');
 flow.dispatch('sell');flow.dispatch('sell-location','shirotae');flow.dispatch('pick',{id:'herb',location:'shirotae'});flow.dispatch('add',1);
 flow.dispatch('purchase');flow.dispatch('yes');assert.equal(data.money,84);assert.equal(I.countItem(data.vitals,'shirotae','herb'),1);
});
