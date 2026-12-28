import {gear} from './runtime/gear-study/shop.mjs';
import {slots as originalSlots} from './runtime/equipment-menu-study/equipment.mjs?v=elementAffinity1';
import {heroGrowth} from './hero-growth.mjs?v=elementAffinity1';
import {ACTOR_IDS,BAG_LIMIT} from './inventory.mjs?v=treasure1';

// First village stock: retain the approved study's identities/bonuses, price
// for the early journey economy (6–9 ryo per ordinary encounter).
const prices={steel:48,indigo:44,guard:24};
const traditionalGear=Object.freeze(['steel','indigo','guard']);
const earthHizukiGear=Object.freeze({id:'earthBlade',name:'土守の太刀',slot:'weapon',bonus:8,description:'攻撃力 +8・大地属性',price:56,swatch:'steel',element:'earth',allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(['earth'])});
const windHizukiGear=[
 {id:'windCutter',name:'風切の太刀',slot:'weapon',bonus:13,description:'攻撃力 +13',price:96,swatch:'steel'},
 {id:'windArmor',name:'風渡りの胴',slot:'armor',bonus:10,description:'守備力 +10',price:82,swatch:'indigo'},
 {id:'azureGauntlet',name:'蒼紐の籠手',slot:'hands',bonus:5,description:'守備力 +5',price:42,swatch:'guard'}
].map(item=>({...item,allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(['bridge-village'])}));
const shirotaeGear=[
 {id:'windPinwheel',name:'風車の形代',slot:'weapon',bonus:7,description:'攻撃力 +7',price:58,swatch:'wind',attackTint:'#c6efab'},
 {id:'shrineSilk',name:'白絹の巫女衣',slot:'armor',bonus:5,description:'守備力 +5',price:44,swatch:'indigo'},
 {id:'knotBrace',name:'結び紐の腕飾り',slot:'hands',bonus:3,description:'守備力 +3',price:26,swatch:'guard'}
].map(item=>({...item,allowedActors:Object.freeze(['shirotae']),shopRegions:Object.freeze(['bridge-village'])}));
// Worn at recruitment; these unique humble items are not shop stock.
const starterGear=[
 {id:'whitePaper',name:'白紙の形代',slot:'weapon',bonus:2,description:'攻撃力 +2',price:null},
 {id:'cottonMiko',name:'木綿の巫女衣',slot:'armor',bonus:2,description:'守備力 +2',price:null}
].map(item=>({...item,allowedActors:Object.freeze(['shirotae'])}));
const STARTER_GEAR_BY_ACTOR=Object.freeze({shirotae:Object.freeze(starterGear.map(g=>g.id))});
const treasureGear=[
 {id:'trailTabi',name:'山歩きの足袋',slot:'feet',bonus:3,description:'素早さ +3',price:null},
 {id:'cottonBrace',name:'木綿の手甲',slot:'hands',bonus:2,description:'守備力 +2',price:null},
 {id:'stoneBrace',name:'石護の腕輪',slot:'charm',bonus:5,description:'守備力 +5・素早さ -2',price:null}
];
export const GEAR_GOODS=Object.freeze([...gear.goods.map(item=>({...item,description:item.description.replace(/^攻撃 /,'攻撃力 ').replace(/^守備 /,'守備力 '),price:prices[item.id],allowedActors:Object.freeze(['hizuki']),excludeShopRegions:Object.freeze(['bridge-village'])})),earthHizukiGear,...windHizukiGear,...shirotaeGear,...starterGear,...treasureGear].map(Object.freeze));
export const gearGoodsForRegion=region=>GEAR_GOODS.filter(g=>Number.isSafeInteger(g.price)&&(!g.shopRegions||g.shopRegions.includes(region))&&!g.excludeShopRegions?.includes(region));
const slots=Object.freeze([...originalSlots,{id:'feet',label:'足',original:'なし'},{id:'charm',label:'お守り',original:'なし'}]);
export const EQUIPMENT_SLOTS=slots;
// bag keeps the total owned quantity, including worn copies. This is the
// legacy save contract; deriving spare stock avoids a lossy migration.
const emptySlots=()=>Object.fromEntries(slots.map(s=>[s.id,null]));
export const equipmentEmpty=()=>({bag:{},equipped:emptySlots()});
const byId=id=>GEAR_GOODS.find(item=>item.id===id);
const record=value=>Boolean(value&&typeof value==='object'&&!Array.isArray(value));
export const equipmentActorSlots=(state,actor='hizuki')=>({...emptySlots(),...(actor==='hizuki'?state?.equipped:state?.partyEquipped?.[actor])});
export const canEquipGear=(actor,id)=>ACTOR_IDS.includes(actor)&&Boolean(byId(id))&&(!byId(id).allowedActors||byId(id).allowedActors.includes(actor));
function wornCount(state,id){return ACTOR_IDS.reduce((n,actor)=>n+Object.values(equipmentActorSlots(state,actor)).filter(worn=>worn===id).length,0);}
export const equipmentAvailable=(state,id)=>Math.max(0,(state?.bag?.[id]??0)-wornCount(state,id));
function validSlots(row,actor,bag,requireOriginal=false,legacy=false){
 if(!record(row)||Object.keys(row).some(id=>!slots.some(s=>s.id===id)))return false;
 return slots.every(({id})=>{
  if(!Object.hasOwn(row,id))return !requireOriginal||!originalSlots.some(s=>s.id===id);
  return row[id]===null||Boolean(bag[row[id]]&&byId(row[id])?.slot===id&&(canEquipGear(actor,row[id])||legacy&&traditionalGear.includes(row[id])));
 });
}
function validateEquipment(state,legacy=false){
 if(!record(state)||!record(state.bag)||!validSlots(state.equipped,'hizuki',state.bag,true,legacy))return false;
 if(Object.entries(state.bag).some(([id,n])=>!byId(id)||!Number.isSafeInteger(n)||n<1||n>BAG_LIMIT||(byId(id).price===null&&n!==1)))return false;
 if(state.partyEquipped!==undefined&&(!record(state.partyEquipped)||Object.keys(state.partyEquipped).some(actor=>actor==='hizuki'||!ACTOR_IDS.includes(actor)||!validSlots(state.partyEquipped[actor],actor,state.bag,false,legacy))))return false;
 return Object.keys(state.bag).every(id=>wornCount(state,id)<=state.bag[id]);
}
export const equipmentValid=state=>validateEquipment(state);
// Saves from before actor restrictions may contain traditional equipment on a
// companion. Validate against that exact legacy rule, then return only worn
// incompatible pieces to spare stock. Never lose a bought copy or actor gear.
export function migrateLegacyEquipment(state){
 if(equipmentValid(state)||!validateEquipment(state,true))return state;
 const next={...state,bag:{...state.bag},equipped:{...state.equipped},partyEquipped:{}};
 for(const [actor,row] of Object.entries(state.partyEquipped??{})){
  next.partyEquipped[actor]=Object.fromEntries(Object.entries(row).map(([slot,id])=>[slot,id===null||canEquipGear(actor,id)?id:null]));
 }
 return next;
}
export function equipmentBaseName(actor,slot){
 if(actor==='shirotae'&&slot==='weapon')return '紙の形代';
 return actor==='hizuki'?slots.find(s=>s.id===slot)?.original??'なし':'なし';
}
export const shirotaeAttackTint=state=>byId(equipmentActorSlots(state,'shirotae').weapon)?.attackTint;
export function equipmentCopy(state){
 if(!equipmentValid(state))return equipmentEmpty();
 const copy={bag:{...state.bag},equipped:equipmentActorSlots(state)};
 if(state.partyEquipped)copy.partyEquipped=Object.fromEntries(Object.keys(state.partyEquipped).map(actor=>[actor,equipmentActorSlots(state,actor)]));
 return copy;
}
export function grantEquipment(state,id){
 if(!equipmentValid(state)||!byId(id)||state.bag[id])return null;
 const next=equipmentCopy(state);next.bag[id]=1;return next;
}
// Grant only missing, unique starting pieces. Ownership is the migration
// marker: an intentionally removed piece is never automatically re-equipped.
// Older joins retain purchased equipment, even when the starting pieces arrive later.
export function ensureStarterGear(state,actor){
 if(!equipmentValid(state)||!STARTER_GEAR_BY_ACTOR[actor])return state;
 let next=state;
 for(const id of STARTER_GEAR_BY_ACTOR[actor]){
  if(next.bag[id])continue;
  const item=byId(id),granted=grantEquipment(next,id);
  if(!granted)continue;
  next=equipmentActorSlots(granted,actor)[item.slot]===null?selectEquipment(granted,item.slot,id,actor):granted;
 }
 return next;
}
const validMoney=money=>Number.isSafeInteger(money)&&money>=0&&money<=99999;
const validQuantity=n=>Number.isSafeInteger(n)&&n>0&&n<=BAG_LIMIT;
const refusal=(money,equipment,notice)=>({money,equipment,changed:false,notice});
export const gearSellPrice=id=>Number.isSafeInteger(byId(id)?.price)?Math.max(1,Math.floor(byId(id).price/2)):null;
export function gearPurchase(money,state,id,quantity=1){
 const item=byId(id);
 if(!validMoney(money)||!equipmentValid(state)||!item||!Number.isSafeInteger(item.price)||!validQuantity(quantity))return refusal(money,state,'その品は購入できません。');
 if(money<item.price*quantity)return refusal(money,state,'所持金が足りません。');
 if((state.bag[id]??0)+quantity>BAG_LIMIT)return refusal(money,state,'ふくろがいっぱいです。');
 const next=equipmentCopy(state);next.bag[id]=(next.bag[id]??0)+quantity;
 return {money:money-item.price*quantity,equipment:next,changed:true,notice:item.name+'を購入しました。'};
}
export function gearSale(money,state,id,quantity=1){
 const price=gearSellPrice(id);
 if(!validMoney(money)||!equipmentValid(state)||price===null||!validQuantity(quantity)||equipmentAvailable(state,id)<quantity)return refusal(money,state,'その品は売れません。');
 if(money+price*quantity>99999)return refusal(money,state,'所持金がいっぱいです。');
 const next=equipmentCopy(state);next.bag[id]-=quantity;if(!next.bag[id])delete next.bag[id];
 return {money:money+price*quantity,equipment:next,changed:true,notice:byId(id).name+'を売りました。'};
}
export function equipmentAction(money,state,id,mode){
 // Retain the legacy single-hero purchase/toggle API for saved prototypes;
 // the current shop uses explicit purchase, sale and equip commands.
 if(!equipmentValid(state)||!validMoney(money))return refusal(money,state,'装備を確認できません。');
 const item=byId(id);
 if(!item||item.price===null)return refusal(money,state,'その品は取り扱っていません。');
 if(mode==='buy'){
  if(state.bag[id])return refusal(money,state,'すでに持っています。');
  return gearPurchase(money,state,id);
 }
 if(mode!=='use')return refusal(money,state,'操作できません。');
 if(!state.bag[id])return refusal(money,state,'先に購入してください。');
 const unequip=state.equipped[item.slot]===id;
 const next=selectEquipment(state,item.slot,unequip?null:id);
 if(!next)return refusal(money,state,'その品は装備できません。');
 return {money,equipment:next,changed:true,notice:item.name+(unequip?'を外しました。':'を装備しました。')};
}
export function equipmentCandidates(state,slot,actor='hizuki'){
 const part=slots.find(x=>x.id===slot);if(!part||!ACTOR_IDS.includes(actor)||!equipmentValid(state))return [];
 const worn=equipmentActorSlots(state,actor)[slot];
 return [{id:null,name:equipmentBaseName(actor,part.id),slot,bonus:0},...GEAR_GOODS.filter(i=>i.slot===slot&&canEquipGear(actor,i.id)&&(i.id===worn||equipmentAvailable(state,i.id)>0))];
}
export function selectEquipment(state,slot,id,actor='hizuki'){
 if(!equipmentValid(state)||!equipmentCandidates(state,slot,actor).some(x=>x.id===id))return null;
 const next=equipmentCopy(state),row={...equipmentActorSlots(next,actor),[slot]:id};
 if(actor==='hizuki')next.equipped=row;
 else next.partyEquipped={...next.partyEquipped,[actor]:row};
 return next;
}
export function equippedActor(base,state=equipmentEmpty(),actor='hizuki'){
 const worn=equipmentActorSlots(state,actor),bonus=slot=>byId(worn[slot])?.bonus??0;
 const weaponElement=byId(worn.weapon)?.element;
 // Only explicitly authored resistance effects on worn equipment contribute.
 const elementDefense={};
 for(const id of Object.values(worn))for(const [element,p] of Object.entries(byId(id)?.elementDefense??{})){
  if(Number.isFinite(p)&&p>=0&&p<=100)elementDefense[element]=(elementDefense[element]??100)*p/100;
 }
 return {...base,atk:base.atk+bonus('weapon'),def:base.def+bonus('armor')+bonus('hands')+bonus('charm'),speed:base.speed+bonus('feet')-(worn.charm==='stoneBrace'?2:0),...(weaponElement?{weaponElement}:{}),...(Object.keys(elementDefense).length?{elementDefense}:{})};
}
export function equippedHero(heart,state=equipmentEmpty()){return equippedActor(heroGrowth(heart),state);}
export function previewGear(base,state,id,actor='hizuki',slot=byId(id)?.slot){
 if(!equipmentValid(state)||!ACTOR_IDS.includes(actor)||!slots.some(s=>s.id===slot)||id!==null&&(!canEquipGear(actor,id)||byId(id)?.slot!==slot))return null;
 const current=equippedActor(base,state,actor),copy=equipmentCopy(state),row={...equipmentActorSlots(copy,actor),[slot]:id};
 // Preview prospective purchase even if not yet in bag. It is a pure
 // comparison, never a commit; only selectEquipment consumes spare stock.
 if(actor==='hizuki')copy.equipped=row;
 else copy.partyEquipped={...copy.partyEquipped,[actor]:row};
 return {current,next:equippedActor(base,copy,actor)};
}
export function gearShopView(money,heart,state,region='lake'){
 const stats=equippedHero(heart,state);
 return {money,atk:stats.atk,def:stats.def,goods:gearGoodsForRegion(region).filter(i=>canEquipGear('hizuki',i.id)).map(item=>({...item,owned:Boolean(state.bag[item.id]),worn:state.equipped[item.slot]===item.id}))};
}
