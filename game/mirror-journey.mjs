import {OVERLAND_START} from './overland.mjs?v=lakeDoorSpace1';
import {ISLAND_START} from './hanagasumino-return.mjs?v=mizuchiBoss1';
export const VALLEY_MIRROR_RETURN=Object.freeze({x:-9.3,z:16.77});
export const mirrorJourney=(zone,restored)=>!restored?null:zone==='valley'?
 {map:'island',position:ISLAND_START,forward:ISLAND_START.face,caption:'花霞野・天妖の社',mirror:true}:
 zone==='island'?{map:'valley',position:VALLEY_MIRROR_RETURN,forward:[0,1],caption:'鏡の祠の谷',mirror:true}:null;
// After the mirror recovers, the old approach is no longer a long mandatory
// detour through the foothills. The valley and broad mainland field connect.
export function restoredPass(zone,route,restored){
 if(!route||!restored)return route;
 if(zone==='world'&&route.id==='overland-return')return {...route,map:'valley',position:VALLEY_MIRROR_RETURN,forward:[0,1],caption:'鏡の祠の谷',label:'鏡の祠の谷へ戻る'};
 if(zone==='valley'&&route.map==='field')return {...route,map:'world',position:OVERLAND_START,forward:[-.36,-.933],caption:'北東の大陸・広域フィールド'};
 return route;
}
