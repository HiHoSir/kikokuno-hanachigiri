import {roomExteriorPoint} from './room-entrances.mjs?v=offshoreHorizon2';
import {EARTH_HOUSES} from './earth-journey.mjs?v=inspectReach1';
import {LAKE_PLOTS} from './lakeside.mjs?v=partyPolish1';

export const LAKE_INN='lakeside';
const door=LAKE_PLOTS.find(plot=>plot.id==='inn').door;
const lakeside=Object.freeze({zone:'lake',room:'inn',x:door.x,z:door.z+.075,face:Object.freeze([0,-1]),name:'湖畔の宿'});
export const EARTH_INN='earth-inn';
const ed=EARTH_HOUSES.find(p=>p.id==='inn').door;
const earth=Object.freeze({zone:'earth',room:'inn',x:ed.x,z:ed.z+.075,face:Object.freeze([0,-1]),name:'土鈴の宿'});
export const BRIDGE_INN='bridge-inn';
const bridgeInn=Object.freeze({zone:'bridge-village',room:BRIDGE_INN,...roomExteriorPoint('bridge-village',BRIDGE_INN),face:Object.freeze([0,-1]),name:'橋守の宿'});
export const EAST_PORT_INN='east-port-inn';
const eastPortInn=Object.freeze({zone:'east-port',room:EAST_PORT_INN,...roomExteriorPoint('east-port',EAST_PORT_INN),face:Object.freeze([0,-1]),name:'橋守の宿・東'});
export function innCheckpoint(id){return id===LAKE_INN?lakeside:id===EARTH_INN?earth:id===BRIDGE_INN?bridgeInn:id===EAST_PORT_INN?eastPortInn:null;}

export function settleDefeat(money,vitals,hero){
 const lost=Math.floor(money/4);
 return {money:money-lost,lost,vitals:{...vitals,hp:hero.hp,mp:hero.mp}};
}

