import {roomExteriorPoint} from './room-entrances.mjs?v=woodworkVillage1';
import {EARTH_HOUSES} from './earth-journey.mjs?v=woodworkVillage1';
import {LAKE_PLOTS} from './lakeside.mjs?v=lakeInteriorFix1';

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
export const WOODWORK_INN='woodwork-inn';
const woodworkInn=Object.freeze({zone:'woodwork-village',room:WOODWORK_INN,...roomExteriorPoint('woodwork-village',WOODWORK_INN),face:Object.freeze([0,-1]),name:'雫森の宿'});
export function innCheckpoint(id){return id===LAKE_INN?lakeside:id===EARTH_INN?earth:id===BRIDGE_INN?bridgeInn:id===EAST_PORT_INN?eastPortInn:id===WOODWORK_INN?woodworkInn:null;}

// Inn identities follow successfully presented interiors, not geography guesses.
export function innIdentity(zone,room){
 return zone==='lake'&&room==='inn'?LAKE_INN:zone==='earth'&&room==='inn'?EARTH_INN:zone==='bridge-village'&&room===BRIDGE_INN?BRIDGE_INN:zone==='east-port'&&room===EAST_PORT_INN?EAST_PORT_INN:zone==='woodwork-village'&&room===WOODWORK_INN?WOODWORK_INN:null;
}
export function settleRescueParty(party){
 const survived=party.some(m=>m.id!=='hizuki'&&m.vitals.hp>0);
 const patches=Object.fromEntries(party.filter(m=>m.id==='hizuki'||!survived&&m.vitals.hp===0).map(m=>[m.id,{hp:1,mp:m.vitals.mp}]));
 return {patches,rescueBy:survived?'companion':'traveller'};
}

export function settleDefeat(money,vitals){
 const lost=Math.floor(money/4);
 return {money:money-lost,lost,vitals:{...vitals,hp:1}};
}

