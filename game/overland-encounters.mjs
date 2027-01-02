import {EARTH_WORLD_GATE,CLAY_WORLD_GATE,EARTH_WORLD_CRACK,EARTH_NEXT_GATE} from './earth-journey.mjs?v=fieldAudit1';
import {SEA,LAKE,geography,overlandWalkable,travelOptions,walkOverland} from './overland.mjs?v=fieldAudit1';
import {continuousWalkable,walkContinuous,toWindAtlas,windTerrain,innerSeaTerrain,inWindRegion} from './wind-field-model.mjs?v=villageLife1';
import {NATURE_HINT} from './overland-nature.mjs?v=fieldAudit1';
import {createFoothillPace} from './random-foothill.mjs?v=lakeApproach1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,forwardWood,cliffAhead,waterEnemyCandidate} from './encounter-habitats.mjs?v=lakeApproach1';

const safeGates=travelOptions('world').map(route=>({...route.at,r:3.65}));
const safeSites=[...safeGates,{...EARTH_WORLD_GATE,r:3.1},{...CLAY_WORLD_GATE,r:3.2},{...EARTH_WORLD_CRACK,r:3},{...EARTH_NEXT_GATE,r:3.1},{...NATURE_HINT,r:NATURE_HINT.r+1.25}];
const safe=p=>safeSites.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<s.r);
export const createOverlandPace=random=>createFoothillPace(random,12,19);
// A coordinate on the eastern side of the old atlas seam can still be
// physically part of the preserved western land, e.g. the northern beach.
// Route by actual land ownership once coastal exploration is available.
const preserved=p=>{const a=toWindAtlas(p);return windTerrain(a.x,a.z).region==='preserved';};
export const worldUsesWindEncounters=(p,coastal=false)=>inWindRegion(p)&&!(coastal&&preserved(p));
const overlandEncounterWalkable=(x,z,r,restored,coastal)=>overlandWalkable(x,z,r,false,restored)||
 (coastal&&restored&&preserved({x,z})&&continuousWalkable(x,z,r,true,true,true));
export const isOverlandEncounterSafe=(p,restored=false,coastal=false)=>safe(p)||!overlandEncounterWalkable(p.x,p.z,.24,restored,coastal);

export function overlandEncounterSite(hero,heading,{height,obstacles,spawnObstacles,encounterTrees,isResolved,waterObstacles,coastal=false,random=Math.random}){
 const restored=isResolved?.()??false;
 if(isOverlandEncounterSafe(hero,restored,coastal))return null;
 const expanded=coastal&&!overlandWalkable(hero.x,hero.z,.24,false,restored);
 const walkable=(X,Z,r)=>overlandEncounterWalkable(X,Z,r,restored,coastal);
 const encounterSafe=q=>isOverlandEncounterSafe(q,restored,coastal);
 const len=Math.hypot(...heading);
 if(!(len>1e-6))return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 for(const angle of [0,.24,-.24,.45,-.45,.64,-.64]){
  const c=Math.cos(angle),s=Math.sin(angle),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of [3.7,3.45,3.2]){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z},h=height(x,z);
   const aquatic=waterEnemyCandidate(x>=17?'east':'world','world',hero,p,null,{height,obstacles:expanded?waterObstacles??obstacles:obstacles,spawnObstacles:expanded?waterObstacles??spawnObstacles:spawnObstacles,safe,random,waterAt:(X,Z)=>{
    if(expanded){const t=innerSeaTerrain(toWindAtlas({x:X,z:Z}));return t.kind==='sea'&&!t.reef&&!t.blockedRock?{kind:'sea',y:SEA}:t.kind==='lake'?{kind:'fresh',y:LAKE}:null;}
    const t=geography(X,Z,false,restored);return t.s<=0?{kind:'sea',y:SEA}:t.l<.15?{kind:'fresh',y:LAKE}:null;
   }});
   if(aquatic)return {...aquatic,id:'overland-random-'+aquatic.enemy};
   if(encounterSafe(p)||Math.abs(h-y)>.58||obstacles?.blocks(x,z,x,z,.40))continue;
   if([.25,.5,.75].some(t=>{
    const a=hero.x+dx*gap*t,b=hero.z+dz*gap*t;
    return safe({x:a,z:b})||Math.abs(height(a,b)-(y+(h-y)*t))>.30;
   }))continue;
   const next={...hero},walked=coastal?walkContinuous(next,dx,dz,gap,obstacles,true,restored,true):walkOverland(next,dx,dz,gap,obstacles,restored);
   if(walked<gap-.02||Math.hypot(next.x-x,next.z-z)>.02)continue;
   const here=geography(x,z,false,restored),region=x>=17?'east':'world';
   const habitat=here.s<3.2?'coast':here.l<3.4?'water':cliffAhead(p,heading,height,(X,Z)=>{const q=geography(X,Z,false,restored);return q.ridge>2.35||q.mineRise>1.6||q.hills>3.8&&Math.min(q.road,q.side,q.east)>2.4;})?'cliff':forwardWood(hero,p,heading,encounterTrees)?'wood':'grass';
   // Use the candidate's actual distance to the original road, rather than
   // the hero's level or position. The adjacent wilderness, cliff, coast and
   // water habitats retain their populations, including on a return visit.
   const roster=region==='world'&&here.road<=2.8&&(habitat==='grass'||habitat==='wood')?'lakeApproach':region;
   const enemy=chooseHabitatEnemy(roster,habitat,random);
   if(!clearEncounterFootprint(p,{height,walkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:encounterSafe}))continue;
   return {id:'overland-random-'+enemy,enemy,zone:'world',x,z,repeatable:true};
  }
 }
 return null;
}
