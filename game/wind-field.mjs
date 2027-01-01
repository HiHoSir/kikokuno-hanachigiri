import {forestLocalZone,FOREST_CACHES} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {FOREST_LOCAL_MARKERS,FOREST_WOODCUTTER_MARKER,FOREST_BOUNDARY_MARKER,forestWoodcutterPresent,forestChapterStage} from './forest-dungeon-story.mjs?v=firstAwakening1';
import {ENISHI_HERMIT,enishiHermitPresent} from './enishi-progress.mjs?v=enishiWarp1';
import {WOODWORK_CAST} from './woodwork-village-layout.mjs?v=enishiWarp1';
import {SEA} from './overland.mjs?v=fieldAudit1';
import {FOREST_SITES,forestBridgeAt,forestStreamAt} from './forest-region.mjs?v=fieldAudit1';
import {INNER_PORTS} from './inner-sea-route.mjs?v=fieldAudit1';
import {EAST_PORT_GATE,EAST_PORT_PEOPLE} from './east-port-layout.mjs?v=villageLife1';
import {windFormation} from './wind-enemies.mjs?v=hermitCoastEncounter1';
import {BRIDGE_VILLAGE_PEOPLE} from './wind-village-layout.mjs?v=villageLife1';
import {WIND_STOP_MARKERS,WIND_DOSOJIN_MARKERS,stopSafe} from './wind-road-stops.mjs?v=villageLife1';
import {markedReach,preciseMarkedReach,markerNear,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,cliffAhead,encounterRareChoice,rareEncounterNearby,rareEvent,waterEnemyCandidate} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
import {WIND_ENTRY,WIND_JOIN_GATE,VILLAGE_GATES,WIND_BRIDGE,WIND_LANDMARKS,WIND_PIER,WIND_DOCK,windWalkable,forestWalkable,windBridgeAt,windPierAt,windTerrain,walkWind,walkContinuous,toContinuousWorld,toWindAtlas} from './wind-field-model.mjs?v=villageLife1';
export const WIND_MARKERS=Object.freeze([...WIND_STOP_MARKERS,...WIND_DOSOJIN_MARKERS,...BRIDGE_VILLAGE_PEOPLE,...EAST_PORT_PEOPLE,...WOODWORK_CAST,...FOREST_LOCAL_MARKERS,...WIND_LANDMARKS.map(q=>({...q,...(q.id==='wind-dock'?INNER_PORTS.wind.board:{}),r:2.0})),{id:'forest-dock',...INNER_PORTS.forest.board,r:2.0},{id:'forest-falls',...FOREST_SITES.falls,r:1.8},{id:'forest-sacred',...FOREST_SITES.clearing,r:1.8},{id:'forest-east-port',...FOREST_SITES.eastPort,r:1.8},{id:'wind-bridge-info',x:WIND_BRIDGE.a.x,z:WIND_BRIDGE.a.z+2.5,r:2.2}]);
const localMarker=q=>WIND_STOP_MARKERS.includes(q)||WIND_DOSOJIN_MARKERS.includes(q)||BRIDGE_VILLAGE_PEOPLE.includes(q)||EAST_PORT_PEOPLE.includes(q)||WOODWORK_CAST.includes(q)||FOREST_LOCAL_MARKERS.includes(q);
const eastLocal=q=>EAST_PORT_PEOPLE.includes(q)||q.id==='wind-shrine';
const matchesZone=(q,zone)=>forestLocalZone(zone)?q.zone===zone:FOREST_LOCAL_MARKERS.includes(q)?false:zone==='woodwork-village'?WOODWORK_CAST.includes(q):zone==='east-port'?eastLocal(q):zone==='bridge-village'?BRIDGE_VILLAGE_PEOPLE.includes(q)||q.id==='wind-bridge-monument':!eastLocal(q)&&!WOODWORK_CAST.includes(q)&&!BRIDGE_VILLAGE_PEOPLE.includes(q)&&q.id!=='wind-bridge-monument';
const storyMarkerVisible=(q,zone,handled)=>q.id===ENISHI_HERMIT.id?enishiHermitPresent(handled):q.id===FOREST_BOUNDARY_MARKER.id?forestChapterStage(handled)==='boundary':q.id===FOREST_WOODCUTTER_MARKER.id||q.id==='woodwork-forester'?forestWoodcutterPresent(zone,handled):true;
const liveMarker=(q,positions)=>positions?.has(q.id)?{...q,...positions.get(q.id),id:q.id}:q;
export const windMarkers=(p,zone='windfield',handled=[],positions)=>WIND_MARKERS.filter(q=>matchesZone(q,zone)&&storyMarkerVisible(q,zone,handled)).filter(q=>markerNear(p,liveMarker(q,positions),localMarker(q)?Math.min(q.r,MARK_REACH.world):MARK_REACH.world)).map(q=>q.id);
// Receiving the final forest instrument is a deliberate shrine-object
// interaction, not an ordinary marker hint. Keep that reward's prior cone.
const preciseWindTarget=(q,handled)=>FOREST_CACHES.some(c=>c.id===q.id)||q.id==='forest-sacred-observe'&&forestChapterStage(handled)==='contract';
export const windAction=(p,face,zone='windfield',handled=[],clear,allowed=()=>true,positions)=>{const q=WIND_MARKERS.filter(q=>matchesZone(q,zone)&&storyMarkerVisible(q,zone,handled)&&allowed(q)).filter(q=>(preciseWindTarget(q,handled)?preciseMarkedReach:markedReach)(p,liveMarker(q,positions),localMarker(q)?Math.min(q.r,MARK_REACH.world):MARK_REACH.world,face,q.r,undefined,clear)).map(q=>liveMarker(q,positions)).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];return q?{...q,label:'調べる'}:null;};
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.z-q.z)<r;
const windEncounterProtected=p=>forestBridgeAt(p)||stopSafe(p)||near(p,EAST_PORT_GATE.field,4)||near(p,VILLAGE_GATES.southField,4)||near(p,VILLAGE_GATES.northField,3)||windBridgeAt(p,-2.0)||windPierAt(p,-1)||near(p,WIND_ENTRY,4.2)||near(p,WIND_JOIN_GATE,4.2)||windTerrain(p.x,p.z).region==='preserved'||WIND_MARKERS.some(q=>matchesZone(q,'windfield')&&!WIND_DOSOJIN_MARKERS.includes(q)&&near(p,q,4.0));
export const windEncounterWalkable=(x,z,r=.16)=>windTerrain(x,z).region==='forest'?forestWalkable({x,z},r):windWalkable(x,z,r);
export const windEncounterSafe=p=>windEncounterProtected(p)||!windEncounterWalkable(p.x,p.z,.24);
function walkEncounter(p,u,v,len,obstacles){
 if(windTerrain(p.x,p.z).region!=='forest')return walkWind(p,u,v,len,obstacles);
 const q=toContinuousWorld(p);
 const adapter=obstacles&&{blocks(ox,oz,x,z,r){const a=toWindAtlas({x:ox,z:oz}),b=toWindAtlas({x,z});return obstacles.blocks(a.x,a.z,b.x,b.z,r);}};
 const d=walkContinuous(q,u,v,len,adapter,true,true,true);
 Object.assign(p,toWindAtlas(q));return d;
}
export function windEncounterSite(hero,heading,{height,obstacles,spawnObstacles,waterObstacles,seaY=SEA,random=Math.random,handled=[],onlyRare=false,joined=false}){
 if(windEncounterSafe(hero))return null;
 const len=Math.hypot(...heading);if(len<1e-6)return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 if(onlyRare&&!rareEncounterNearby('windfield',hero,3.71,handled))return null;
 const rolls=new Map();
 for(const a of [0,.24,-.24,.45,-.45,.64,-.64]){
  const c=Math.cos(a),s=Math.sin(a),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of [3.7,3.45,3.2]){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z},h=height(x,z);
   const rare=encounterRareChoice('windfield',p,{handled,random,onlyRare,rolls});
   if(onlyRare&&!rare)continue;
   const aquatic=waterEnemyCandidate(windTerrain(x,z).region==='forest'?'forest':'wind','windfield',hero,p,rare,{height,obstacles:waterObstacles??obstacles,spawnObstacles:waterObstacles??spawnObstacles,safe:windEncounterProtected,random,waterAt:(X,Z)=>(()=>{const a=windTerrain(X,Z);return a.kind==='sea'?{kind:'sea',y:seaY}:a.region==='forest'&&a.kind==='river'?{kind:'fresh',y:a.water}:null;})()});
   if(aquatic)return aquatic;
   if(windEncounterSafe(p)||Math.abs(h-y)>.58||obstacles?.blocks(x,z,x,z,.40))continue;
   if([.25,.5,.75].some(t=>{const q={x:hero.x+dx*gap*t,z:hero.z+dz*gap*t};return windEncounterSafe(q)||Math.abs(height(q.x,q.z)-(y+(h-y)*t))>.30;}))continue;
   const next={...hero};if(walkEncounter(next,dx,dz,gap,obstacles)<gap-.02||Math.hypot(next.x-x,next.z-z)>.02)continue;
   const t=windTerrain(x,z),habitat=t.shore<4.2?'coast':t.region==='forest'&&forestStreamAt(x,z).d<2.4?'water':cliffAhead(p,heading,height,(X,Z)=>windTerrain(X,Z).y>h+1.1)?'cliff':t.forest>.36?'wood':'grass';
   const rosterRegion=t.region==='forest'?'forest':t.region==='corridor'?'corridor':'wind';
   const enemy=rare?.enemy??chooseHabitatEnemy(rosterRegion,habitat,random);
   if(!clearEncounterFootprint(p,{height,walkable:windEncounterWalkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:windEncounterSafe}))continue;
   if(rare)return rareEvent(rare,p);
   const event={id:'windfield-random-'+enemy,enemy,zone:'windfield',x,z,habitat,rosterRegion,repeatable:true};
   const roster=windFormation(enemy,habitat,joined,random,rosterRegion);
   if(roster.length===2){
    const pair=windPairFootprints(hero,p,[dx,dz],roster,{height,obstacles,spawnObstacles});
    if(pair)return {...event,x:pair[0].x,z:pair[0].z,enemies:pair};
   }
   return event;
  }
 }return null;
}


// Keep the original encounter camera and use physical separation instead.
// A narrow lane or slope falls back to one enemy; never place one through a wall.
export function windPairFootprints(hero,p,[u,v],roster,{height,obstacles,spawnObstacles}){
 const separation=encounterRadius(roster[0])+encounterRadius(roster[1])+.26;
 const y=height(hero.x,hero.z);
 for(const sign of [1,-1])for(const longitudinal of [0,.22,-.22]){
  const a={x:p.x+v*sign*separation*.5+u*longitudinal,z:p.z-u*sign*separation*.5+v*longitudinal,enemy:roster[0]};
  const b={x:p.x-v*sign*separation*.5-u*longitudinal,z:p.z+u*sign*separation*.5-v*longitudinal,enemy:roster[1]};
  if([a,b].every(q=>{
   if(Math.abs(height(q.x,q.z)-y)>.58||!clearEncounterFootprint(q,{height,walkable:windEncounterWalkable,obstacles,spawnObstacles,radius:encounterRadius(q.enemy),safe:windEncounterSafe}))return false;
   const nx=q.x-hero.x,nz=q.z-hero.z,d=Math.hypot(nx,nz),end={...hero};
   return walkEncounter(end,nx,nz,d,obstacles)>=d-.02&&Math.hypot(end.x-q.x,end.z-q.z)<.025;
  }))return [a,b];
 }
 return null;
}
