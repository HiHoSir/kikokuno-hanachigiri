import test from 'node:test';
import assert from 'node:assert/strict';
import {GEAR_GOODS,gearGoodsForRegion,equipmentEmpty,grantEquipment,selectEquipment} from '../../game/equipment.mjs';
import {migrateInventory,itemsForRegion} from '../../game/inventory.mjs';
import {shopTradeView,commitTrade,equipTrade} from '../../game/shop-transactions.mjs';
import {createShopFlow} from '../../game/shop-menu.mjs';

const party=[{id:'hizuki',name:'緋月',base:{hp:100,mp:50,atk:20,def:10,speed:15,spellPower:10,level:5}},{id:'shirotae',name:'白妙',base:{hp:100,mp:50,atk:10,def:8,speed:20,spellPower:20,level:5}}];
const state=(region,equipment=equipmentEmpty())=>({region,kind:'gear',money:5000,equipment,party,vitals:migrateInventory({hp:50,mp:20,items:0})});
const slots=['weapon','armor','hands','feet','charm'];
const ids=items=>items.map(g=>g.id);

test('buy view groups by existing part order then by actual primary stat in every region, never by price or catalog insertion',()=>{
 for(const region of ['lake','earth','bridge-village','east-port','woodwork-village']){
  const goods=shopTradeView(state(region)).goods;
  assert.deepEqual([...ids(goods)].sort(),ids(gearGoodsForRegion(region)).sort(),region+' stock equality');
  for(let i=1;i<goods.length;i++){
   const a=goods[i-1],b=goods[i];assert.ok(slots.indexOf(a.slot)<=slots.indexOf(b.slot),region+' slots '+a.id+' '+b.id);
   if(a.slot===b.slot)assert.ok(a.bonus<=b.bonus,region+' bonus '+a.id+' '+b.id);
  }
 }
 assert.deepEqual(ids(shopTradeView(state('lake')).goods),['plainBlade','steel','katana','cottonWear','indigo','leatherWear','leatherHands','guard','hardHands','strawSandals','waraji']);
 assert.deepEqual(ids(shopTradeView(state('earth')).goods.filter(g=>g.slot==='weapon')),['steel','katana','earthBlade','uchigatana']);
 assert.deepEqual(ids(shopTradeView(state('bridge-village')).goods.filter(g=>g.slot==='hands')),['cottonKnot','knotBrace','azureGauntlet','silkKnot','ironHands','platedHands']);
});

test('sell view sorts mixed and unique equipment, preserving worn/unsellable limits, without pricing non-sale equipment as zero',()=>{
 const owned=['galeClaw','stoneBrace','oldBarkCharm','bambooKnot','moonShellNetsuke','tideKnotNetsuke','waterTabi','trailTabi','ironHands','windSilkBrace','guard','plainBlade','steel','windCutter'];
 let gear=equipmentEmpty();for(const id of owned)gear=grantEquipment(gear,id);
 gear=selectEquipment(gear,'weapon','steel','hizuki');
 const sales=shopTradeView(state('woodwork-village',gear)).sales;
 assert.deepEqual(ids(sales),['plainBlade','steel','windCutter','guard','ironHands','windSilkBrace','trailTabi','waterTabi','bambooKnot','oldBarkCharm','stoneBrace','moonShellNetsuke','tideKnotNetsuke','galeClaw']);
 assert.equal(sales.find(g=>g.id==='steel').limit,0);
 assert.equal(sales.find(g=>g.id==='steel').worn,1);
 assert.equal(sales.find(g=>g.id==='galeClaw').price,null);
 assert.equal(sales.find(g=>g.id==='galeClaw').limit,0);
 assert.deepEqual(ids(shopTradeView(state('lake',gear)).sales),ids(sales));
 assert.equal(commitTrade(state('lake',gear),{mode:'sell',id:'steel',location:'bag'}).changed,false);
 assert.equal(commitTrade(state('lake',gear),{mode:'sell',id:'galeClaw',location:'bag'}).changed,false);
 const sold=commitTrade(state('lake',gear),{mode:'sell',id:'guard',location:'bag'});
 assert.equal(sold.money,5012);assert.equal(sold.changed,true);assert.equal(sold.equipment.equipped.weapon,'steel');
});

test('initial selected row and category changes follow the same stable ordering, actor compare and transaction use the chosen ID',()=>{
 let s=state('bridge-village');
 const flow=createShopFlow({read:()=>shopTradeView(s),commit:req=>(s=commitTrade(s,req)),equip:(actor,id)=>(s=equipTrade(s,actor,id))});
 flow.dispatch('open');assert.equal(flow.state.id,'foldedPaper');
 flow.dispatch('category','hands');assert.equal(flow.state.id,'cottonKnot');
 flow.dispatch('pick','silkKnot');flow.dispatch('compare','shirotae');
 assert.equal(flow.state.id,'silkKnot');assert.equal(flow.view().goods.find(g=>g.id===flow.state.id).comparisons.hizuki,null);
 flow.dispatch('purchase','equip');flow.dispatch('yes');assert.equal(s.equipment.partyEquipped.shirotae.hands,'silkKnot');
 assert.equal(s.money,4928);
 flow.dispatch('continue');assert.equal(flow.state.id,'silkKnot');assert.equal(flow.state.category,'hands');
 flow.dispatch('sell');assert.equal(flow.state.id,'silkKnot');assert.equal(flow.view().sales[0].limit,0);
});

test('ordinary item shops preserve the regional item catalog order',()=>{
 const itemState={...state('lake'),kind:'item'};
 assert.deepEqual(ids(shopTradeView(itemState).goods),itemsForRegion('lake').map(([id])=>id));
});
