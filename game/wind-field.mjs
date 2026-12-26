import {BRIDGE_VILLAGE_PEOPLE} from './wind-village-layout.mjs?v=bridgeVillageSeparate1';
import {WIND_STOP_MARKERS,WIND_DOSOJIN_MARKERS,stopSafe} from './wind-road-stops.mjs?v=bridgeVillageSeparate1';
import {markedReach,markerNear,MARK_REACH} from './interaction-range.mjs?v=inspectReach1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,cliffAhead} from './encounter-habitats.mjs?v=enemyScale1';
import {WIND_ENTRY,WIND_JOIN_GATE,VILLAGE_GATES,WIND_BRIDGE,WIND_LANDMARKS,WIND_PIER,WIND_DOCK,windWalkable,windBridgeAt,windPierAt,windTerrain,walkWind} from './wind-field-model.mjs?v=bridgeVillageSeparate1';
export const WIND_MARKERS=Object.freeze([...WIND_STOP_MARKERS,...WIND_DOSOJIN_MARKERS,...BRIDGE_VILLAGE_PEOPLE,...WIND_LANDMARKS.map(q=>({...q,r:2.0})),{id:'wind-bridge-info',x:WIND_BRIDGE.a.x,z:WIND_BRIDGE.a.z+2.5,r:2.2}]);
const localMarker=q=>WIND_STOP_MARKERS.includes(q)||WIND_DOSOJIN_MARKERS.includes(q)||BRIDGE_VILLAGE_PEOPLE.includes(q);
const matchesZone=(q,zone)=>zone==='bridge-village'?BRIDGE_VILLAGE_PEOPLE.includes(q)||q.id==='wind-bridge-monument':!BRIDGE_VILLAGE_PEOPLE.includes(q)&&q.id!=='wind-bridge-monument';
export const windMarkers=(p,zone='windfield')=>WIND_MARKERS.filter(q=>matchesZone(q,zone)).filter(q=>markerNear(p,q,localMarker(q)?Math.min(q.r,MARK_REACH.world):MARK_REACH.world)).map(q=>q.id);
export const windAction=(p,face,zone='windfield')=>{const q=WIND_MARKERS.filter(q=>matchesZone(q,zone)).filter(q=>markedReach(p,q,localMarker(q)?q.r:MARK_REACH.world,face,q.r)).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];return q?{...q,label:'調べる'}:null;};
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.z-q.z)<r;
export const windEncounterSafe=p=>stopSafe(p)||near(p,VILLAGE_GATES.southField,4)||near(p,VILLAGE_GATES.northField,3)||!windWalkable(p.x,p.z,.24)||windBridgeAt(p,-2.0)||windPierAt(p,-1)||near(p,WIND_ENTRY,4.2)||near(p,WIND_JOIN_GATE,4.2)||windTerrain(p.x,p.z).region==='preserved'||WIND_MARKERS.some(q=>!WIND_DOSOJIN_MARKERS.includes(q)&&near(p,q,4.0));
export function windEncounterSite(hero,heading,{height,obstacles,spawnObstacles,random=Math.random}){
 if(windEncounterSafe(hero))return null;
 const len=Math.hypot(...heading);if(len<1e-6)return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 for(const a of [0,.24,-.24,.45,-.45,.64,-.64]){
  const c=Math.cos(a),s=Math.sin(a),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of [3.7,3.45,3.2]){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z},h=height(x,z);
   if(windEncounterSafe(p)||Math.abs(h-y)>.58||obstacles?.blocks(x,z,x,z,.40))continue;
   if([.25,.5,.75].some(t=>{const q={x:hero.x+dx*gap*t,z:hero.z+dz*gap*t};return windEncounterSafe(q)||Math.abs(height(q.x,q.z)-(y+(h-y)*t))>.30;}))continue;
   const next={...hero};if(walkWind(next,dx,dz,gap,obstacles)<gap-.02||Math.hypot(next.x-x,next.z-z)>.02)continue;
   const t=windTerrain(x,z),habitat=t.shore<4.2?'water':cliffAhead(p,heading,height,(X,Z)=>windTerrain(X,Z).y>h+1.1)?'cliff':t.forest>.36?'wood':'grass';
   const enemy=chooseHabitatEnemy('east',habitat,random);
   if(!clearEncounterFootprint(p,{height,walkable:windWalkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:windEncounterSafe}))continue;
   return {id:'windfield-random-'+enemy,enemy,zone:'windfield',x,z,repeatable:true};
  }
 }return null;
}

