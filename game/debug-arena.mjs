import {forestConfrontation,FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG} from './forest-dungeon-story.mjs?v=firstAwakening1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs?v=hermitCoastEncounter1';
import {encounterRadius,clearEncounterFootprint} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
import {WIND_TENGU,WIND_TENGU_TRIGGER,windBridgePoint,WIND_BRIDGE_LENGTH} from './wind-tengu-event.mjs?v=villageLife1';
import {seaBattleSite,seaBattleAnchors} from './sea-battle-layout.mjs?v=fieldAudit1';
import {toContinuousWorld,innerSeaTerrain} from './wind-field-model.mjs?v=villageLife1';
import {DEBUG_ZONES} from './debug-battle.mjs?v=earlyRecovery2';
import {windEncounterSite,windPairFootprints,windEncounterSafe,windEncounterWalkable} from './wind-field.mjs?v=enishiWarp1';
import {WIND_BELL_SITE} from './wind-enemies.mjs?v=hermitCoastEncounter1';
import {RARE_ENCOUNTERS} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
import {foothillEncounterSite} from './random-foothill.mjs?v=openingEncounter1';
import {overlandEncounterSite} from './overland-encounters.mjs?v=villageLife1';
import {clayEncounterSite} from './clay-dungeon.mjs?v=earlyRecovery2';
import {FIELD_ROAD,fieldWalkable} from './northeast-field.mjs?v=fieldAudit1';
import {OVERLAND_ROAD,EAST_ROAD,CLAY_ROAD,overlandWalkable} from './overland.mjs?v=fieldAudit1';
import {CLAY_ROUTES} from './clay-layout.mjs?v=caveNetwork1';
import {earthWalkable,GUARDIAN_AT,GUARDIAN_LOOK,EARTH_BOSS} from './earth-journey.mjs?v=fieldAudit1';
import {MIZUCHI_POOL,MIZUCHI_LOOK} from './lakeside.mjs?v=fieldAudit1';
import {MIZUCHI_BOSS} from './mizuchi-story.mjs?v=mizuchiBoss1';
export function debugBattleArena(id,stage,second=null){
 const zone=DEBUG_ZONES[id];
 if(zone==='sea'){const boat={x:240,z:53,yaw:0},event=seaBattleSite(boat,innerSeaTerrain,{kind:id,random:()=>.8});if(!event)return null;const at=toContinuousWorld(seaBattleAnchors(boat,event.side,0,id).hero);return {at,boat,face:[event.side,0],event:toContinuousWorld({...event,id:'debug-'+id})};}
 if(id==='forestWrath')return {at:{x:0,z:5.6},face:[0,-1],event:forestConfrontation([...FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG])};
 if(id==='warajiSpirit'){const a=debugBattleArena('weasel',stage);return a?{...a,event:{...a.event,id:'debug-warajiSpirit',enemy:id,repeatable:false}}:null;}
 if(zone==='windfield'){
  if(FOREST_ENEMY_DEFS[id]){
   for(let x=268;x<=301;x+=1)for(let z=48;z<=85;z+=1){
    const at={x,z};if(windEncounterSafe(at))continue;
    for(const face of [[1,0],[-1,0],[0,1],[0,-1]]){
     const event=windEncounterSite(at,face,{...stage,random:()=>.1,handled:[WIND_BELL_SITE.id]});
     if(!event||Number.isFinite(event.waterY)||!clearEncounterFootprint(event,{...stage,walkable:windEncounterWalkable,safe:windEncounterSafe,radius:encounterRadius(id)}))continue;
     if(!second)return {at,face,event:{...event,id:'debug-'+id,enemy:id}};
     const pair=windPairFootprints(at,event,face,[id,second],stage);
     if(pair)return {at,face,event:{...event,...pair[0],id:'debug-'+id+'-'+second,enemies:pair}};
    }
   }
   return null;
  }
  const known={weasel:[188,137,1,0,0],windWoman:[188,137,1,0,.6],gecko:[188,138,-1,0,0],kite:[188,138,-1,0,.6],hermit:[188,146,Math.SQRT1_2,Math.SQRT1_2,.6]};
  if(id==='bell'&&!second){
   const event=windEncounterSite(WIND_BELL_SITE.at,WIND_BELL_SITE.forward,{...stage,onlyRare:true,random:()=>0});
   return event&&{at:WIND_BELL_SITE.at,face:WIND_BELL_SITE.forward,event};
  }
  const evaluate=(at,face,roll)=>{
   const event=windEncounterSite(at,face,{...stage,random:()=>roll,handled:[WIND_BELL_SITE.id]});
   if(!event||event.enemy!==id&&!(second&&id==='bell'))return null;
   if(!second)return {at,face,event};
   const d=Math.hypot(event.x-at.x,event.z-at.z)||1,heading=[(event.x-at.x)/d,(event.z-at.z)/d];
   const enemies=windPairFootprints(at,event,heading,[id,second],stage);
   return enemies&&{at,face:heading,event:{...event,...enemies[0],id:'debug-'+id+'-'+second,enemies}};
  };
  if(known[id]){
   const [x,z,u,v,roll]=known[id],p=evaluate({x,z},[u,v],roll);
   if(p)return p;
  }
  for(let x=188;x<=198;x++)for(let z=137;z<=151;z++){
   const at={x,z};if(windEncounterSafe(at))continue;
   for(const face of [[1,0],[-1,0],[0,1],[0,-1],[Math.SQRT1_2,Math.SQRT1_2],[-Math.SQRT1_2,Math.SQRT1_2]])for(const roll of [0,.22,.4,.6,.78,.95]){
    const p=evaluate(at,face,roll);if(p)return p;
   }
  }
  return null;
 }
 if(id==='tengu'){const at=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER-.55)),foe=toContinuousWorld(windBridgePoint(WIND_BRIDGE_LENGTH*.62)),d=Math.hypot(foe.x-at.x,foe.z-at.z);return {at,face:[(foe.x-at.x)/d,(foe.z-at.z)/d],event:{id:WIND_TENGU,zone:'world',enemy:id,...foe,minGap:5.5,repeatable:false}};}
 if(id==='mizuchi')return {at:{x:MIZUCHI_LOOK.x,z:MIZUCHI_LOOK.z},face:[0,-1],event:{id:MIZUCHI_BOSS,zone,enemy:id,x:MIZUCHI_POOL.x-.2,z:MIZUCHI_POOL.z+1.85,center:MIZUCHI_POOL,minGap:6.25,repeatable:false}};
 if(id==='guardian')return {at:{x:GUARDIAN_LOOK.x,z:GUARDIAN_LOOK.z},face:[0,-1],event:{id:EARTH_BOSS,zone,enemy:id,x:GUARDIAN_AT.x,z:GUARDIAN_AT.z+1.1,center:GUARDIAN_AT,minGap:5.5,repeatable:false}};
 // Explicitly chosen QA enemies are not subject to campaign unlock ranks.
 const seek=zone==='field'?(at,face,options)=>foothillEncounterSite(at,face,{...options,rank:4}):zone==='world'?overlandEncounterSite:clayEncounterSite;
 const rare=RARE_ENCOUNTERS.find(r=>r.enemy===id);
 if(rare){
  const event=seek(rare.at,rare.forward,{...stage,onlyRare:true,handled:[],random:()=>0});
  return event?.enemy===id?{at:rare.at,face:rare.forward,event}:null;
 }
 const walkable=zone==='field'?fieldWalkable:zone==='world'?(x,z,r)=>overlandWalkable(x,z,r,false,stage.isResolved?.()??false):(x,z,r)=>earthWalkable('clay',x,z,r);
 // The old first frog review site is beside a foreground boulder. Prefer
 // the existing open foothill trail for this art review, not a new camera;
 // keep real encounter validation and fall back to the original search.
 if(id==='frog'||id==='kawahime'){
  // Keep the dry camera-review fixture independent of changing encounter weights.
  const at={x:-13.5,z:3.4},face=id==='frog'?[Math.SQRT1_2,-Math.SQRT1_2]:[1,0];
  if(walkable(at.x,at.z,.24)&&!stage.obstacles?.blocks(at.x,at.z,at.x,at.z,.24)){
   const event=seek(at,face,{...stage,handled:RARE_ENCOUNTERS.map(r=>r.id),random:()=>id==='frog'?.50:.98});
   if(event?.enemy===id&&!Number.isFinite(event.waterY))return {at,face,event};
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
