import {gear,transact} from '../prototypes/current/dist/gear-study/shop.mjs';
import {slots} from '../prototypes/current/dist/equipment-menu-study/equipment.mjs';
import {heroGrowth} from './hero-growth.mjs?v=doreiGuardian1';

// First village stock: retain the approved study's identities/bonuses, price
// for the early journey economy (6–9 ryo per ordinary encounter).
const prices={steel:48,indigo:44,guard:24};
export const GEAR_GOODS=Object.freeze(gear.goods.map(item=>Object.freeze({...item,price:prices[item.id]})));
export const EQUIPMENT_SLOTS=slots;
const shop=Object.freeze({...gear,goods:GEAR_GOODS});
export const equipmentEmpty=()=>({bag:{},equipped:Object.fromEntries(slots.map(s=>[s.id,null]))});
const byId=id=>GEAR_GOODS.find(item=>item.id===id);
export function equipmentValid(state){
 if(!state||!state.bag||!state.equipped||Array.isArray(state.bag)||Array.isArray(state.equipped))return false;
 if(Object.keys(state.bag).some(id=>!byId(id)||state.bag[id]!==1))return false;
 return Object.keys(state.equipped).length===slots.length&&slots.every(({id})=>{
  if(!Object.hasOwn(state.equipped,id))return false;
  const worn=state.equipped[id];
  return worn===null||Object.hasOwn(state.bag,worn)&&byId(worn)?.slot===id;
 });
}
export function equipmentCopy(state){return equipmentValid(state)?{bag:{...state.bag},equipped:{...state.equipped}}:equipmentEmpty();}
export function equipmentAction(money,state,id,mode){
 if(!equipmentValid(state)||!Number.isSafeInteger(money)||money<0)return {money,equipment:state,changed:false,notice:'装備を確認できません。'};
 const next={money,...equipmentCopy(state)},notice=transact(shop,next,id,mode);
 const {bag,equipped}=next;
 return {money:next.money,equipment:{bag,equipped},notice,changed:next.money!==money||JSON.stringify(equipped)!==JSON.stringify(state.equipped)};
}
export function equipmentCandidates(state,slot){
 const part=slots.find(x=>x.id===slot);if(!part)return [];
 return [{id:null,name:part.original,slot,bonus:0},...GEAR_GOODS.filter(i=>i.slot===slot&&state.bag[i.id])];
}
export function selectEquipment(state,slot,id){
 if(!equipmentValid(state)||!equipmentCandidates(state,slot).some(x=>x.id===id))return null;
 return {...equipmentCopy(state),equipped:{...state.equipped,[slot]:id}};
}
export function equippedHero(heart,state=equipmentEmpty()){
 const grown=heroGrowth(heart),bonus=slot=>byId(state.equipped[slot])?.bonus??0;
 return {...grown,atk:grown.atk+bonus('weapon'),def:grown.def+bonus('armor')+bonus('hands')};
}
export function gearShopView(money,heart,state){
 const stats=equippedHero(heart,state);
 return {money,atk:stats.atk,def:stats.def,goods:GEAR_GOODS.map(item=>({...item,owned:Boolean(state.bag[item.id]),worn:state.equipped[item.slot]===item.id}))};
}
