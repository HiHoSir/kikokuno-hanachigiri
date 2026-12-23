import {EARTH_HOUSES} from './earth-journey.mjs?v=earthBellMemory1';
import {LAKE_PLOTS} from './lakeside.mjs?v=contactLine1';

export const LAKE_INN='lakeside';
const door=LAKE_PLOTS.find(plot=>plot.id==='inn').door;
const lakeside=Object.freeze({zone:'lake',room:'inn',x:door.x,z:door.z+.075,face:Object.freeze([0,-1]),name:'湖畔の宿'});
export const EARTH_INN='earth-inn';
const ed=EARTH_HOUSES.find(p=>p.id==='inn').door;
const earth=Object.freeze({zone:'earth',room:'inn',x:ed.x,z:ed.z+.075,face:Object.freeze([0,-1]),name:'土鈴の宿'});
export function innCheckpoint(id){return id===LAKE_INN?lakeside:id===EARTH_INN?earth:null;}

export function settleDefeat(money,vitals,hero){
 const lost=Math.floor(money/4);
 return {money:money-lost,lost,vitals:{...vitals,hp:hero.hp,mp:hero.mp}};
}
