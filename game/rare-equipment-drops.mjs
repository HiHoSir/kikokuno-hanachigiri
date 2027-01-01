// Roll once on the victory screen, then apply exactly the displayed prize
// when the actual battle result is settled. Unique gear remains unique.
import {grantEquipment} from './equipment.mjs?v=forestFlowFire1';
export const RARE_EQUIPMENT=Object.freeze({
 crab:Object.freeze({id:'shellCharm',chance:.04}),
 redCrab:Object.freeze({id:'shellCharm',chance:.04}),
 oldKodama:Object.freeze({id:'oldBarkCharm',chance:.035}),
 bambooMouse:Object.freeze({id:'bambooShoes',chance:.035}),
 mossWall:Object.freeze({id:'mossHandGuard',chance:.03}),
 sawaHime:Object.freeze({id:'streamCharm',chance:.03}),
 kodama:Object.freeze({id:'seedCharm',chance:.03}),
 weasel:Object.freeze({id:'galeClaw',chance:.025}),
 kite:Object.freeze({id:'featherCharm',chance:.025}),
 mouse:Object.freeze({id:'bambooKnot',chance:.035}),
 susuki:Object.freeze({id:'susukiLegWrap',chance:.03}),
 kawahime:Object.freeze({id:'waterTabi',chance:.025}),
 moguri:Object.freeze({id:'clayGauntlet',chance:.03}),
 windWoman:Object.freeze({id:'windSilkBrace',chance:.03}),
 // These rare-site species are already difficult to discover. Their first
 // victory yields a unique reward; subsequent encounters cannot duplicate it.
 mirrorSpirit:Object.freeze({id:'mirrorCharm',chance:1}),
 stonePrincess:Object.freeze({id:'stoneFlowerCharm',chance:1}),
 bell:Object.freeze({id:'bellCharm',chance:1}),
 warajiSpirit:Object.freeze({id:'tsukumoWaraji',chance:1})
});
export function rollRareEquipment(enemies,outcome,equipment,random=Math.random,multiplier=1){
 if(outcome!=='win')return [];
 const earned=[];
 for(const enemy of Array.isArray(enemies)?enemies:[enemies]){
  const r=RARE_EQUIPMENT[enemy];
  if(r&&!equipment.bag[r.id]&&!earned.includes(r.id)&&random()<Math.min(1,r.chance*multiplier))earned.push(r.id);
 }
 return earned;
}
export function settleRareEquipment(equipment,ids,outcome){
 if(outcome!=='win')return equipment;
 let next=equipment;
 for(const id of ids??[])if(Object.values(RARE_EQUIPMENT).some(r=>r.id===id))next=grantEquipment(next,id)??next;
 return next;
}
