import {hasCurableAilment} from './battle-ailments.mjs';
// Shared bag and individual carried items. The legacy dumpling counter is a
// mirror for older combat/save callers; inventory is authoritative when present.
export const ITEM_DEFS=Object.freeze({
 herb:Object.freeze({name:'薬草',hp:20,price:8}),
 dumpling:Object.freeze({name:'回復団子',hp:30,price:16}),
 medicine:Object.freeze({name:'上薬',hpPercent:50,price:36}),
 fineMedicine:Object.freeze({name:'特上薬',hpPercent:75,price:96}),
 divineMedicine:Object.freeze({name:'霊薬',hpPercent:100,price:240}),
 spiritWater:Object.freeze({name:'霊水',mp:20,price:28}),
 guardCharm:Object.freeze({name:'守り札',guard:3,price:24}),
 antidote:Object.freeze({name:'毒消し',cure:Object.freeze(['poison']),price:12}),
 purifyingMedicine:Object.freeze({name:'清め薬',cure:'all',price:42})
});
// Future regions must explicitly opt into higher tiers; do not leak them into existing shops.
export const itemsForRegion=region=>Object.entries(ITEM_DEFS).filter(([id])=>ITEM_DEFS[id].cure?['woodwork-village','forest','fire','ice','thunder','light','final'].includes(region):id==='fineMedicine'?['fire','ice','thunder','light','final'].includes(region):id==='divineMedicine'?['thunder','light','final'].includes(region):id==='medicine'?region!=='lake'&&region!=='valley':true);
export const recoveryHP=(id,maxHP)=>ITEM_DEFS[id]?.hp??Math.ceil(maxHP*(ITEM_DEFS[id]?.hpPercent??0)/100);
export const CARRY_LIMIT=8,BAG_LIMIT=99;
// Reserve the fourth storage ID independently of the character's name or
// recruitment. Empty legacy saves keep their original three storage rows.
const LEGACY_ACTOR_IDS=Object.freeze(['hizuki','shirotae','ainagi']);
export const ACTOR_IDS=Object.freeze([...LEGACY_ACTOR_IDS,'party4']);
const count=(row,id)=>row?.[id]??0;
const total=row=>Object.values(row??{}).reduce((a,b)=>a+b,0);
const rowValid=(r,cap)=>r&&typeof r==='object'&&!Array.isArray(r)&&Object.entries(r).every(([id,n])=>Object.hasOwn(ITEM_DEFS,id)&&Number.isSafeInteger(n)&&n>0&&n<=cap);
export function validInventory(inv){
 return Boolean(inv&&rowValid(inv.bag,BAG_LIMIT)&&inv.held&&typeof inv.held==='object'&&!Array.isArray(inv.held)&&
 Object.keys(inv.held).every(id=>ACTOR_IDS.includes(id))&&ACTOR_IDS.every(id=>rowValid(inv.held[id]??{},CARRY_LIMIT)&&total(inv.held[id])<=CARRY_LIMIT));
}
const copy=i=>({bag:{...i.bag},held:Object.fromEntries(ACTOR_IDS.filter(id=>LEGACY_ACTOR_IDS.includes(id)||Object.hasOwn(i.held,id)).map(id=>[id,{...i.held[id]}]))});
export function migrateInventory(v){
 const i=validInventory(v.inventory)?copy(v.inventory):{bag:{},held:Object.fromEntries(LEGACY_ACTOR_IDS.map(id=>[id,{}]))};
 if(!validInventory(v.inventory)&&Number.isSafeInteger(v.items)&&v.items>0){
  i.held.hizuki.dumpling=Math.min(CARRY_LIMIT,v.items);
  if(v.items>CARRY_LIMIT)i.bag.dumpling=Math.min(BAG_LIMIT,v.items-CARRY_LIMIT);
 }
 return {...v,inventory:i,items:count(i.held.hizuki,'dumpling')};
}
const row=(i,location)=>location==='bag'?i.bag:i.held[location];
export function countItem(v,location,id){
 if(!Object.hasOwn(ITEM_DEFS,id))return 0;
 if(v.inventory)return count(row(v.inventory,location),id);
 return location==='hizuki'&&id==='dumpling'?(v.items??0):0;
}
export const carriedTotal=(v,actor='hizuki')=>v.inventory?total(v.inventory.held[actor]):actor==='hizuki'?(v.items??0):0;
function change(v,location,id,delta){
 const next=migrateInventory(v);
 if(ACTOR_IDS.includes(location)&&!Object.hasOwn(next.inventory.held,location))next.inventory.held[location]={};
 const r=row(next.inventory,location);
 if(!r||!Object.hasOwn(ITEM_DEFS,id))return null;
 const n=count(r,id)+delta;
 if(n<0||n>(location==='bag'?BAG_LIMIT:CARRY_LIMIT)||location!=='bag'&&total(r)+delta>CARRY_LIMIT)return null;
 if(n)r[id]=n;else delete r[id];
 return {...next,items:count(next.inventory.held.hizuki,'dumpling')};
}
export function grantItemTo(v,location,id,n=1){return Number.isSafeInteger(n)&&n>0&&['bag',...ACTOR_IDS].includes(location)?change(v,location,id,n):null;}
export function removeItemQuantity(v,location,id,n=1){return Number.isSafeInteger(n)&&n>0&&['bag',...ACTOR_IDS].includes(location)?change(v,location,id,-n):null;}
export function grantItem(v,id,n=1){return grantItemTo(v,'bag',id,n);}
export function transferItem(v,from,to,id){
 if(from===to||!['bag',...ACTOR_IDS].includes(from)||!['bag',...ACTOR_IDS].includes(to))return null;
 const next=change(v,from,id,-1);return next?change(next,to,id,1):null;
}
export const consumeItem=(v,location,id)=>change(v,location,id,-1);
export function canUseItem(v,hero,id,location='hizuki',battle=false){
 const d=ITEM_DEFS[id];
 return Boolean(d&&countItem(v,location,id)>0&&(!battle||location!=='bag')&&((d.hp||d.hpPercent)&&v.hp<hero.hp||d.mp&&v.mp<hero.mp||battle&&d.guard||battle&&d.cure&&hasCurableAilment(v.ailments,d.cure)));
}
export function useRecoveryItem(v,hero,id,location='hizuki'){
 if(!canUseItem(v,hero,id,location,false))return null;
 const d=ITEM_DEFS[id],next=consumeItem(v,location,id);
 return {...next,hp:Math.min(hero.hp,v.hp+recoveryHP(id,hero.hp)),mp:Math.min(hero.mp,v.mp+(d.mp??0))};
}
export function itemDescription(id){
 const d=ITEM_DEFS[id];return d.cure?(d.cure==='all'?'戦闘中の状態異常をすべて治す':'戦闘中の毒を治す'):d.hp?'体力 '+d.hp+' 回復':d.hpPercent?'最大体力の '+d.hpPercent+'% 回復':d.mp?'技 '+d.mp+' 回復':'3ターンの間、被ダメージ軽減';
}
