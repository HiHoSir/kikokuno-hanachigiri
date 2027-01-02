// One set of purchase/sale rules for all settlements. No DOM or mutable
// shopping state here; the parent game owns money, inventory and equipment.
import {ITEM_DEFS,itemsForRegion,ACTOR_IDS,BAG_LIMIT,CARRY_LIMIT,countItem,carriedTotal,grantItemTo,removeItemQuantity,itemDescription} from './inventory.mjs?v=earlyRecovery2';
import {GEAR_GOODS,EQUIPMENT_SLOTS,gearGoodsForRegion,equipmentValid,equipmentAvailable,equipmentActorSlots,canEquipGear,gearPurchase,gearSale,gearSellPrice,previewGear,selectEquipment,equipmentBaseName} from './equipment.mjs?v=earlyRecovery2';
import {ELEMENTS} from './element-affinity.mjs?v=elementAffinity1';
export const SHOP_MONEY_LIMIT=99999;
const actors=s=>(Array.isArray(s.party)?s.party:[]).filter(p=>ACTOR_IDS.includes(p.id)&&p.base&&typeof p.name==='string');
const places=s=>['bag',...actors(s).map(p=>p.id)];
const validMoney=m=>Number.isSafeInteger(m)&&m>=0&&m<=SHOP_MONEY_LIMIT;
const qty=q=>Number.isSafeInteger(q)&&q>0&&q<=BAG_LIMIT;
const boughtItems=s=>itemsForRegion(s.region).filter(([id])=>!s.roadTea||id==='dumpling').map(([id,item])=>({id,...item,description:itemDescription(id)}));
const gearItems=s=>gearGoodsForRegion(s.region);
const buyGoods=s=>s.kind==='gear'?gearItems(s):s.kind==='item'?boughtItems(s):[];
const itemSellPrice=id=>Object.hasOwn(ITEM_DEFS,id)?Math.max(1,Math.floor(ITEM_DEFS[id].price/2)):null;
// Sort once in the shared presentation view, before the renderer or initial
// selection consumes it. Equipment definitions, transactions and item shops
// retain their existing order. Do not use actor-relative comparison deltas:
// changing the comparison actor or equipping an item must not reorder rows.
const gearSlotRank=g=>EQUIPMENT_SLOTS.findIndex(slot=>slot.id===g.slot);
const speedCharm=g=>g.slot==='charm'&&!g.bonus&&g.speedBonus>0;
const mainGearBonus=g=>speedCharm(g)?g.speedBonus:g.bonus??0;
const elementRank=g=>{
 const rank=ELEMENTS.findIndex(e=>g.element===e||Object.hasOwn(g.elementDefense??{},e));
 return rank<0?0:rank+1;
};
const priceRank=g=>Number.isFinite(g.price)?g.price:Infinity;
const compareGear=(a,b)=>gearSlotRank(a)-gearSlotRank(b)
 ||Number(speedCharm(a))-Number(speedCharm(b))
 ||mainGearBonus(a)-mainGearBonus(b)
 ||elementRank(a)-elementRank(b)
 ||priceRank(a)-priceRank(b)
 ||(a.id<b.id?-1:a.id>b.id?1:0);
const active=(s,id)=>actors(s).some(p=>p.id===id);
function validPlace(s,location){return places(s).includes(location);}
function capacity(s,id,location){
 return Math.max(0,location==='bag'?BAG_LIMIT-countItem(s.vitals,location,id):CARRY_LIMIT-carriedTotal(s.vitals,location));
}
export function shopQuantityLimit(s,mode,id,location='bag'){
 if(!validMoney(s.money)||!validPlace(s,location)||!['buy','sell'].includes(mode))return 0;
 if(s.kind==='gear'){
  if(!equipmentValid(s.equipment))return 0;
  if(mode==='buy'){
   const g=gearItems(s).find(x=>x.id===id);
   return g&&(location==='bag'||canEquipGear(location,id))?Math.min(Math.floor(s.money/g.price),BAG_LIMIT-(s.equipment.bag[id]??0),1):0;
  }
  const price=gearSellPrice(id);
  return location==='bag'&&price!==null?Math.min(equipmentAvailable(s.equipment,id),Math.floor((SHOP_MONEY_LIMIT-s.money)/price)):0;
 }
 if(s.kind!=='item')return 0;
 if(mode==='buy'){
  const d=boughtItems(s).find(g=>g.id===id);
  return d?Math.min(capacity(s,id,location),Math.floor(s.money/d.price)):0;
 }
 const price=itemSellPrice(id);
 return price===null?0:Math.min(countItem(s.vitals,location,id),Math.floor((SHOP_MONEY_LIMIT-s.money)/price));
}
export function shopTradeView(s){
 const party=actors(s).map(p=>({id:p.id,name:p.name,level:p.base.level}));
 const stock=buyGoods(s);
 const goods=(s.kind==='gear'?[...stock].sort(compareGear):stock).map(g=>({...g,owned:s.kind==='gear'?equipmentAvailable(s.equipment,g.id):countItem(s.vitals,'bag',g.id),
  limits:Object.fromEntries(places(s).map(place=>[place,shopQuantityLimit(s,'buy',g.id,place)])),
  ...(s.kind==='gear'?{comparisons:Object.fromEntries(actors(s).map(p=>[p.id,previewGear(p.base,s.equipment,g.id,p.id)])),
   equippedNames:Object.fromEntries(actors(s).map(p=>[p.id,GEAR_GOODS.find(item=>item.id===equipmentActorSlots(s.equipment,p.id)[g.slot])?.name??equipmentBaseName(p.id,g.slot)])),
   equippedCounts:Object.fromEntries(actors(s).map(p=>[p.id,equipmentActorSlots(s.equipment,p.id)[g.slot]===g.id?1:0]))}:{ownedBy:Object.fromEntries(places(s).map(place=>[place,countItem(s.vitals,place,g.id)]))})}));
 const sales=s.kind==='gear'?GEAR_GOODS.filter(g=>s.equipment.bag[g.id]).map(g=>({...g,location:'bag',price:gearSellPrice(g.id),owned:equipmentAvailable(s.equipment,g.id),worn:ACTOR_IDS.reduce((n,actor)=>n+Object.values(equipmentActorSlots(s.equipment,actor)).filter(id=>id===g.id).length,0),limit:shopQuantityLimit(s,'sell',g.id)})):
  places(s).flatMap(location=>Object.entries(ITEM_DEFS).filter(([id])=>countItem(s.vitals,location,id)>0).map(([id,g])=>({id,name:g.name,description:itemDescription(id),location,price:itemSellPrice(id),owned:countItem(s.vitals,location,id),limit:shopQuantityLimit(s,'sell',id,location)})));
 return {kind:s.kind,money:s.money,party,goods,sales:s.kind==='gear'?sales.sort(compareGear):sales};
}
const fail=(s,notice)=>({...s,changed:false,notice});
export function commitTrade(s,request){
 const {mode,id,quantity=1,location='bag'}=request??{};
 if(!qty(quantity)||quantity>shopQuantityLimit(s,mode,id,location))return fail(s,'その取引はできません。所持金と持ち物を確かめてください。');
 if(s.kind==='gear'){
  const result=mode==='buy'?gearPurchase(s.money,s.equipment,id,quantity):gearSale(s.money,s.equipment,id,quantity);
  return {...s,...result};
 }
 const vitals=mode==='buy'?grantItemTo(s.vitals,location,id,quantity):removeItemQuantity(s.vitals,location,id,quantity);
 if(!vitals)return fail(s,'持ち物を確かめてください。');
 const price=mode==='buy'?boughtItems(s).find(g=>g.id===id).price:itemSellPrice(id);
 return {...s,vitals,money:s.money+(mode==='buy'?-1:1)*price*quantity,changed:true,notice:ITEM_DEFS[id].name+'を'+quantity+'個'+(mode==='buy'?'買いました。':'売りました。')};
}
export function equipTrade(s,actor,id){
 const item=GEAR_GOODS.find(g=>g.id===id);
 if(!active(s,actor)||!item)return fail(s,'その品は装備できません。');
 const next=selectEquipment(s.equipment,item.slot,id,actor);
 return next?{...s,equipment:next,changed:true,notice:item.name+'を装備しました。'}:fail(s,'その品は装備できません。');
}
