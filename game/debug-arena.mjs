import {WIND_TENGU,WIND_TENGU_TRIGGER,windBridgePoint,WIND_BRIDGE_LENGTH} from './wind-tengu-event.mjs?v=bridgeVillageSeparate1';
import {toContinuousWorld} from './wind-field-model.mjs?v=bridgeVillageSeparate1';
import {DEBUG_ZONES} from './debug-battle.mjs?v=bridgeVillageSeparate1';
import {RARE_ENCOUNTERS} from './encounter-habitats.mjs?v=enemyScale1';
import {foothillEncounterSite} from './random-foothill.mjs?v=enemyScale1';
import {overlandEncounterSite} from './overland-encounters.mjs?v=rockPaint1';
import {clayEncounterSite} from './clay-dungeon.mjs?v=bridgeVillageSeparate1';
import {FIELD_ROAD,fieldWalkable} from './northeast-field.mjs?v=inspectReach1';
import {OVERLAND_ROAD,EAST_ROAD,CLAY_ROAD,overlandWalkable} from './overland.mjs?v=inspectReach1';
import {CLAY_ROUTES} from './clay-layout.mjs?v=caveNetwork1';
import {earthWalkable,GUARDIAN_AT,GUARDIAN_LOOK,EARTH_BOSS} from './earth-journey.mjs?v=encounterRoster1';
import {MIZUCHI_POOL,MIZUCHI_LOOK} from './lakeside.mjs?v=inspectReach1';
import {MIZUCHI_BOSS} from './mizuchi-story.mjs?v=mizuchiBoss1';
export function debugBattleArena(id,stage){
 const zone=DEBUG_ZONES[id];
 if(id==='tengu'){const at=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER-.55)),foe=toContinuousWorld(windBridgePoint(WIND_BRIDGE_LENGTH*.62)),d=Math.hypot(foe.x-at.x,foe.z-at.z);return {at,face:[(foe.x-at.x)/d,(foe.z-at.z)/d],event:{id:WIND_TENGU,zone:'world',enemy:id,...foe,minGap:5.5,repeatable:false}};}
 if(id==='mizuchi')return {at:{x:MIZUCHI_LOOK.x,z:MIZUCHI_LOOK.z},face:[0,-1],event:{id:MIZUCHI_BOSS,zone,enemy:id,x:MIZUCHI_POOL.x-.2,z:MIZUCHI_POOL.z+1.85,center:MIZUCHI_POOL,minGap:6.25,repeatable:false}};
 if(id==='guardian')return {at:{x:GUARDIAN_LOOK.x,z:GUARDIAN_LOOK.z},face:[0,-1],event:{id:EARTH_BOSS,zone,enemy:id,x:GUARDIAN_AT.x,z:GUARDIAN_AT.z+1.1,center:GUARDIAN_AT,minGap:5.5,repeatable:false}};
 const seek=zone==='field'?foothillEncounterSite:zone==='world'?overlandEncounterSite:clayEncounterSite;
 const rare=RARE_ENCOUNTERS.find(r=>r.enemy===id);
 if(rare){
  const event=seek(rare.at,rare.forward,{...stage,onlyRare:true,handled:[],random:()=>0});
  return event?.enemy===id?{at:rare.at,face:rare.forward,event}:null;
 }
 const walkable=zone==='field'?fieldWalkable:zone==='world'?(x,z,r)=>overlandWalkable(x,z,r,false,stage.isResolved?.()??false):(x,z,r)=>earthWalkable('clay',x,z,r);
 // The old first frog review site is beside a foreground boulder. Prefer
 // the existing open foothill trail for this art review, not a new camera;
 // keep real encounter validation and fall back to the original search.
 if(id==='frog'){
  const at={x:-13.5,z:3.4},face=[Math.SQRT1_2,-Math.SQRT1_2];
  if(walkable(at.x,at.z,.24)&&!stage.obstacles?.blocks(at.x,at.z,at.x,at.z,.24)){
   const event=seek(at,face,{...stage,handled:RARE_ENCOUNTERS.map(r=>r.id),random:()=>.7});
   if(event?.enemy===id)return {at,face,event};
  }
 }
 const points=zone==='field'?FIELD_ROAD:zone==='world'?[...OVERLAND_ROAD,...EAST_ROAD,...CLAY_ROAD]:CLAY_ROUTES.flatMap(route=>route.points);
 for(const [x,z] of points)for(const off of [-.5,.5,0]){
  const at={x:x+off,z};
  if(!walkable(at.x,at.z,.24)||stage.obstacles?.blocks(at.x,at.z,at.x,at.z,.24))continue;
  for(const face of [[1,0],[-1,0],[0,1],[0,-1],[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2],[-Math.SQRT1_2,Math.SQRT1_2],[-Math.SQRT1_2,-Math.SQRT1_2]])for(const roll of [0,.4,.7,.8,.98,.2,.6,.9]){
   const event=seek(at,face,{...stage,handled:RARE_ENCOUNTERS.map(r=>r.id),random:()=>roll});
   if(event?.enemy===id)return {at,face,event};
  }
 }
 return null;
}
