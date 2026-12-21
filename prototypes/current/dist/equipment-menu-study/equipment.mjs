import {gear,totals,fresh,transact} from '../gear-study/shop.mjs';
import {heroGrowth} from '../../../../game/hero-growth.mjs?v=overlandBattle1';

export const slots=Object.freeze([
 {id:'weapon',label:'武器',original:'旅の刀'},
 {id:'armor',label:'胴',original:'旅装束'},
 {id:'hands',label:'籠手',original:'なし'}
]);
const empty=totals(fresh());
export function createEquipmentTrial(owned=gear.goods.map(item=>item.id)){
 return {...fresh(),bag:Object.fromEntries(gear.goods.filter(item=>owned.includes(item.id)).map(item=>[item.id,1]))};
}
export function candidates(state,slot){
 const part=slots.find(part=>part.id===slot);
 return part?[{id:null,name:part.original},...gear.goods.filter(item=>item.slot===slot&&state.bag[item.id])]:[];
}
export function currentStats(state){
 const initial=heroGrowth(0), now=totals(state);
 return {atk:initial.atk+now.atk-empty.atk,def:initial.def+now.def-empty.def};
}
export function equip(state,slot,id){
 if(!candidates(state,slot).some(item=>item.id===id))return null;
 const next={...state,equipped:{...state.equipped}};
 const changed=id??state.equipped[slot];
 if(state.equipped[slot]!==id&&changed!=null)transact(gear,next,changed,'use');
 return next;
}
export function preview(state,slot,id){
 const next=equip(state,slot,id);
 return next&&currentStats(next);
}
