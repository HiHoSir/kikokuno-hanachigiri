import {EARTH_WORLD_GATE,CLAY_WORLD_GATE,EARTH_WORLD_CRACK,EARTH_NEXT_GATE} from './earth-journey.mjs?v=woodworkVillage1';
import {SEA,LAKE,geography,overlandWalkable,travelOptions,walkOverland} from './overland.mjs?v=woodworkVillage1';
import {NATURE_HINT} from './overland-nature.mjs?v=woodworkVillage1';
import {createFoothillPace} from './random-foothill.mjs?v=enemyRegions1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,forwardWood,cliffAhead,waterEnemyCandidate} from './encounter-habitats.mjs?v=enemyRegions1';

const safeGates=travelOptions('world').map(route=>({...route.at,r:3.65}));
const safeSites=[...safeGates,{...EARTH_WORLD_GATE,r:3.1},{...CLAY_WORLD_GATE,r:3.2},{...EARTH_WORLD_CRACK,r:3},{...EARTH_NEXT_GATE,r:3.1},{...NATURE_HINT,r:NATURE_HINT.r+1.25}];
const safe=p=>safeSites.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<s.r);
export const createOverlandPace=random=>createFoothillPace(random,12,19);
export const isOverlandEncounterSafe=(p,restored=false)=>safe(p)||!overlandWalkable(p.x,p.z,.24,false,restored);

export function overlandEncounterSite(hero,heading,{height,obstacles,spawnObstacles,encounterTrees,isResolved,random=Math.random}){
 const restored=isResolved?.()??false;
 if(isOverlandEncounterSafe(hero,restored))return null;
 const len=Math.hypot(...heading);
 if(!(len>1e-6))return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 for(const angle of [0,.24,-.24,.45,-.45,.64,-.64]){
  const c=Math.cos(angle),s=Math.sin(angle),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of [3.7,3.45,3.2]){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z},h=height(x,z);
   const aquatic=waterEnemyCandidate(x>=17?'east':'world','world',hero,p,null,{height,obstacles,spawnObstacles,safe,random,waterAt:(X,Z)=>{
    const t=geography(X,Z,false,restored);return t.l<.15?LAKE:t.s<=0?SEA:null;
   }});
   if(aquatic)return {...aquatic,id:'overland-random-'+aquatic.enemy};
   if(isOverlandEncounterSafe(p,restored)||Math.abs(h-y)>.58||obstacles?.blocks(x,z,x,z,.40))continue;
   if([.25,.5,.75].some(t=>{
    const a=hero.x+dx*gap*t,b=hero.z+dz*gap*t;
    return safe({x:a,z:b})||Math.abs(height(a,b)-(y+(h-y)*t))>.30;
   }))continue;
   const next={...hero},walked=walkOverland(next,dx,dz,gap,obstacles,restored);
   if(walked<gap-.02||Math.hypot(next.x-x,next.z-z)>.02)continue;
   const here=geography(x,z,false,restored),region=x>=17?'east':'world';
   const habitat=here.l<3.4||here.s<3.2?'water':cliffAhead(p,heading,height,(X,Z)=>{const q=geography(X,Z,false,restored);return q.ridge>2.35||q.mineRise>1.6||q.hills>3.8&&Math.min(q.road,q.side,q.east)>2.4;})?'cliff':forwardWood(hero,p,heading,encounterTrees)?'wood':'grass';
   const enemy=chooseHabitatEnemy(region,habitat,random);
   if(!clearEncounterFootprint(p,{height,walkable:(X,Z,r)=>overlandWalkable(X,Z,r,false,restored),obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:q=>isOverlandEncounterSafe(q,restored)}))continue;
   return {id:'overland-random-'+enemy,enemy,zone:'world',x,z,repeatable:true};
  }
 }
 return null;
}
