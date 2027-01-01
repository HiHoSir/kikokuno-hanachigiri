import {CLAY_CACHES,CLAY_ENTRY,GUARDIAN_LOOK,GUARDIAN_AT,CLAY_SITE,CLAY_WORKSITE,CLAY_TRACE,earthWalkable,walkEarth} from './earth-journey.mjs?v=fieldAudit1';
import {createFoothillPace} from './random-foothill.mjs?v=fieldAudit1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,cliffAhead,encounterRareChoice,rareEncounterNearby,rareEvent,waterEnemyCandidate} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
import {clayTerrain,springRadius,CLAY_SPRING} from './clay-layout.mjs?v=caveNetwork1';
import {MAX_MONEY} from './lake-economy.mjs?v=firstAwakening1';
import {OPENING_ITEMS} from './field-commands.mjs?v=firstAwakening1';
export const createClayPace=random=>createFoothillPace(random,9,15);
export const claySafe=p=>p.z<=-14.1&&Math.abs(p.x)<=7||[CLAY_ENTRY,GUARDIAN_LOOK,GUARDIAN_AT,CLAY_SITE,CLAY_WORKSITE,CLAY_TRACE,...CLAY_CACHES].some(q=>Math.hypot(p.x-q.x,p.z-q.z)<(q===GUARDIAN_AT?5.1:1.85));
export function clayEncounterSite(hero,heading,{height,obstacles,spawnObstacles,random=Math.random,handled=[],onlyRare=false}){
 if(claySafe(hero))return null;
 const len=Math.hypot(...heading);if(len<.001)return null;
 const ux=heading[0]/len,uz=heading[1]/len,h=height(hero.x,hero.z);
 if(onlyRare&&!rareEncounterNearby('clay',hero,3.71,handled))return null;
 const rolls=new Map();
 for(const a of [0,.28,-.28,.55,-.55,1.0,-1.0])for(const gap of [3.7,3.4,3.2]){
  const dx=ux*Math.cos(a)-uz*Math.sin(a),dz=uz*Math.cos(a)+ux*Math.sin(a),
    x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z};
  const rare=encounterRareChoice('clay',p,{handled,random,onlyRare,rolls});
  if(onlyRare&&!rare)continue;
  const aquatic=waterEnemyCandidate('clay','clay',hero,p,rare,{height,obstacles,spawnObstacles,safe:claySafe,random,waterAt:(X,Z)=>springRadius(X,Z)<1?{kind:'fresh',y:CLAY_SPRING.y}:null});
  if(aquatic)return aquatic;
  if(claySafe(p)||!earthWalkable('clay',x,z,.28)||Math.abs(height(x,z)-h)>.42||obstacles?.blocks(x,z,x,z,.35))continue;
  if([.25,.5,.75].some(k=>Math.abs(height(hero.x+dx*gap*k,hero.z+dz*gap*k)-h)>.48))continue;
  const end={...hero};if(walkEarth('clay',end,dx,dz,gap,obstacles)<gap-.02||Math.hypot(end.x-x,end.z-z)>.02)continue;
  const habitat=springRadius(x,z)<1.9?'water':cliffAhead(p,heading,height,(X,Z)=>clayTerrain(X,Z).wall>1.7)?'cliff':'clay';
  const enemy=rare?.enemy??chooseHabitatEnemy('clay',habitat,random);
  if(!clearEncounterFootprint(p,{height,walkable:(X,Z,r)=>earthWalkable('clay',X,Z,r),obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:claySafe,slope:.30}))continue;
  return rare?rareEvent(rare,p):{zone:'clay',id:'clay-random-'+enemy,enemy,x,z,repeatable:true};
 }
 return null;
}
export function claimClayCache(id,handled,money,items){
 const found=CLAY_CACHES.find(c=>c.id===id),result={handled,money,items,status:'taken'};
 if(!found||handled.includes(id))return result;
 if(found.kind==='item'&&items>=OPENING_ITEMS)return {...result,status:'full'};
 return {handled:[...handled,id],money:found.kind==='money'?Math.min(MAX_MONEY,money+24):money,items:found.kind==='item'?items+1:items,status:'opened'};
}
