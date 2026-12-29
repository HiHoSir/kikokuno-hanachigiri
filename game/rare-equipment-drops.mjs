// Roll once on the victory screen, then apply exactly the displayed prize
// when the actual battle result is settled. Unique gear remains unique.
import {grantEquipment} from './equipment.mjs?v=settlementArea1';
export const RARE_EQUIPMENT=Object.freeze({
 crab:Object.freeze({id:'shellCharm',chance:.04}),
 kodama:Object.freeze({id:'seedCharm',chance:.03}),
 weasel:Object.freeze({id:'galeClaw',chance:.025}),
 kite:Object.freeze({id:'featherCharm',chance:.025})
});
export function rollRareEquipment(enemies,outcome,equipment,random=Math.random){
 if(outcome!=='win')return [];
 const earned=[];
 for(const enemy of Array.isArray(enemies)?enemies:[enemies]){
  const r=RARE_EQUIPMENT[enemy];
  if(r&&!equipment.bag[r.id]&&!earned.includes(r.id)&&random()<r.chance)earned.push(r.id);
 }
 return earned;
}
export function settleRareEquipment(equipment,ids,outcome){
 if(outcome!=='win')return equipment;
 let next=equipment;
 for(const id of ids??[])if(Object.values(RARE_EQUIPMENT).some(r=>r.id===id))next=grantEquipment(next,id)??next;
 return next;
}
