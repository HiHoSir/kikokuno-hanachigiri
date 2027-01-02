import {ENISHI_VILLAGES,ENISHI_COST,enishiLearned,enishiVisited} from './enishi-progress.mjs?v=enishiWarp1';
import {innCheckpoint} from './inn-checkpoint.mjs?v=lakeApproach1';
import {innerRescueDock} from './inner-sea-route.mjs?v=fieldAudit1';
export function enishiDestinations(progress){
 if(!enishiLearned(progress.handled??[]))return [];
 return ENISHI_VILLAGES.filter(v=>v.zone!==progress.zone&&enishiVisited(progress,v.zone)).flatMap(v=>{
  const p=innCheckpoint(v.inn);return p?[{id:v.zone,zone:v.zone,name:v.name,position:{x:p.x,z:p.z},forward:[...p.face]}]:[];
 });
}
export function planEnishiWarp(progress,id){
 const {vitals,indoors,busy,dock,mooring,terrain}=progress;
 if(indoors||busy||!vitals||vitals.hp<=0||vitals.mp<ENISHI_COST)return null;
 const destination=enishiDestinations(progress).find(d=>d.id===id);
 if(!destination)return null;
 const vessel=innerRescueDock(dock??'wind',mooring??null,destination.zone==='woodwork-village'?'forest':'wind',terrain);
 return {route:{map:destination.zone,position:destination.position,forward:destination.forward,caption:destination.name,enishi:true},
  vitals:{...vitals,mp:vitals.mp-ENISHI_COST},vessel,sailing:false};
}
