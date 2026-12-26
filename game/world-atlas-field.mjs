// Production adapter for the same world renderer used by the approved trial.
// No second camera, terrain mesh, or reflection is introduced.
import {makeExpeditionScene} from './world-expedition-scene.mjs?v=bridgeVillageSeparate1';
import * as M from './world-expedition-model.mjs?v=worldAtlasMain1';
import {ATLAS_CRACK,ATLAS_VISTA,ATLAS_HOME,ATLAS_REPAIR_FOCUS,GATES,atlasWalkable,walkAtlas} from './world-atlas-connections.mjs?v=bridgeVillageSeparate1';
import {markedReach,markerNear,MARK_REACH} from './interaction-range.mjs?v=inspectReach1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,forwardWood,cliffAhead} from './encounter-habitats.mjs?v=enemy3dFormation1';
import {repairShot} from './earth-repair.mjs?v=inspectReach1';
export function buildAtlasField(scene,soft,atlas){
 const field=makeExpeditionScene(scene,{soft,atlas});
 let resolved=false;
 const height=(x,z)=>M.floor({x,z},resolved?2:0);
 const obstacles={blocks(_x,_z,x,z,r=.16){return !atlasWalkable(x,z,r,resolved);}};
 return {atlasWorld:true,height,obstacles,spawnObstacles:obstacles,castPositions:[],isResolved:()=>resolved,
  update(_time,_opened,cam,hero){field.update(hero);field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);},
  setResolved(value){resolved=Boolean(value);field.setStage(resolved?2:0);field.setRepairProgress(0);},
  setRepairProgress:field.setRepairProgress,
  chunkCount:field.chunkCount
 };
}
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.z-q.z)<r;
const safe=p=>Object.values(GATES).some(q=>near(p,q.at,3.3))||near(p,ATLAS_CRACK,4)||near(p,ATLAS_VISTA,3.2)||M.LANDMARKS.some(q=>near(p,q,4.5));
export const isAtlasEncounterSafe=(p,resolved=false)=>safe(p)||!atlasWalkable(p.x,p.z,.24,resolved);
function nearTrees(p){const i=Math.floor(p.x/M.TREE_SPACING),j=Math.floor(p.z/M.TREE_SPACING),rows=[];
 for(let x=i-4;x<=i+4;x++)for(let z=j-4;z<=j+4;z++){const q=M.treeSite(x,z);if(q)rows.push(q);}return rows;}
export function atlasEncounterSite(hero,heading,{height,obstacles,spawnObstacles,isResolved,random=Math.random}){
 const restored=isResolved?.()??false;if(isAtlasEncounterSafe(hero,restored))return null;
 const len=Math.hypot(...heading);if(!(len>1e-6))return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z),trees=nearTrees(hero);
 for(const angle of [0,.24,-.24,.45,-.45,.64,-.64]){
  const c=Math.cos(angle),s=Math.sin(angle),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of [3.7,3.45,3.2]){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z},h=height(x,z);
   if(isAtlasEncounterSafe(p,restored)||Math.abs(h-y)>.58||obstacles.blocks(x,z,x,z,.40))continue;
   if([.25,.5,.75].some(t=>{const a=hero.x+dx*gap*t,b=hero.z+dz*gap*t;return safe({x:a,z:b})||Math.abs(height(a,b)-(y+(h-y)*t))>.30;}))continue;
   const next={...hero};if(walkAtlas(next,dx,dz,gap,obstacles,restored)<gap-.02||Math.hypot(next.x-x,next.z-z)>.02)continue;
   const t=M.terrain(x,z,restored?2:0),region=x>M.DOCKS.lakeEast.x?'east':'world';
   const water=t.shore<3.2||M.LAKES.some(l=>l.region===t.region&&Math.hypot((x/M.UNIT-l.x)/l.rx,(z/M.UNIT-l.z)/l.rz)<1.30)||M.RIVERS.some(r=>r.points.some(q=>near(p,q,3)));
   const habitat=water?'water':cliffAhead(p,heading,height,(X,Z)=>{const q=M.terrain(X,Z,restored?2:0);return q.ridge>.25||q.y>4&&q.road>2.4;})?'cliff':forwardWood(hero,p,heading,trees)?'wood':'grass';
   const enemy=chooseHabitatEnemy(region,habitat,random);
   if(!clearEncounterFootprint(p,{height,walkable:(X,Z,r)=>atlasWalkable(X,Z,r,restored),obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:q=>isAtlasEncounterSafe(q,restored)}))continue;
   return {id:'overland-random-'+enemy,enemy,zone:'world',x,z,repeatable:true};
  }
 }return null;
}
export const atlasNatureMarker=p=>markerNear(p,ATLAS_VISTA,MARK_REACH.foothill);
export const atlasCrackMarker=p=>markerNear(p,ATLAS_CRACK,MARK_REACH.world);
export function atlasAction(p,face,lakeCrossed){
 if(lakeCrossed&&markedReach(p,ATLAS_CRACK,MARK_REACH.world,face,ATLAS_CRACK.r))return {id:'earth-crack',label:'調べる'};
 if(markedReach(p,ATLAS_VISTA,MARK_REACH.foothill,face))return {id:'wind-stone',label:'調べる'};
 return null;
}
// Approved vista is an intentional temporary cut. Look at the actual island in
// the same geography, never at a decorative duplicate of the island.
export function atlasVistaPose(hero,ground,aspect){
 const target=ATLAS_HOME,dx=target.x-hero.x,dz=target.z-hero.z,len=Math.hypot(dx,dz)||1,u=dx/len,v=dz/len,side=aspect<.77?1.15:2.32;
 return {eye:[hero.x-u*3.65+v*side,ground+6.45,hero.z-v*3.65-u*side],focus:[target.x,M.floor(target)+1,target.z],fov:aspect<.77?Math.min(43,19/aspect):24,far:160,face:[u,v]};
}
export function atlasRepairShot(seconds,aspect){
 const shot=repairShot(seconds,aspect),focus=[ATLAS_REPAIR_FOCUS.x,1.25,ATLAS_REPAIR_FOCUS.z];
 const dx=shot.eye[0]-shot.focus[0],dz=shot.eye[2]-shot.focus[2];
 return {...shot,focus,eye:[focus[0]-dz,shot.eye[1],focus[2]+dx]};
}

// The existing debug menu searches actual encounter placements; it must use
// the same broad terrain as the normal game, not retired world coordinates.
export function atlasDebugBattleArena(id,stage){
 const preferred=id==='nurikabe'?M.artPoint(461,508):null;
 if(preferred)for(const roll of [0,.4,.7,.8,.98,.2,.6,.9]){const face=[0,-1],event=atlasEncounterSite(preferred,face,{...stage,random:()=>roll});if(event?.enemy===id)return {at:preferred,face,event};}
 const directions=[[1,0],[-1,0],[0,1],[0,-1],[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2],[-Math.SQRT1_2,Math.SQRT1_2],[-Math.SQRT1_2,-Math.SQRT1_2]];
 for(const road of M.ROAD_LINES.slice(0,5))for(let j=1;j<road.length;j++){
  const a=road[j-1],b=road[j],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));
  for(let i=0;i<=n;i++){
   const at={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};
   if(isAtlasEncounterSafe(at,stage.isResolved?.()))continue;
   for(const face of directions)for(const roll of [0,.4,.7,.8,.98,.2,.6,.9]){
    const event=atlasEncounterSite(at,face,{...stage,random:()=>roll});
    if(event?.enemy===id)return {at,face,event};
   }
  }
 }return null;
}

