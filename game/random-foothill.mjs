import {FIELD_BOUNDS,SHORE_LEVEL,fieldBrook,fieldTerrain,fieldWalkable,stepField} from './northeast-field.mjs?v=fieldAudit1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,forwardWood,encounterRareChoice,rareEncounterNearby,rareEvent,waterEnemyCandidate} from './encounter-habitats.mjs?v=openingEncounter1';

export function createFoothillPace(random=Math.random,min=7,max=13){
 let left=0;
 const reset=()=>{left=min+(max-min)*random();};
 reset();
 return {reset,defer(){left=1.5;},step(metres){
  if(!Number.isFinite(metres)||metres<=0)return false;
  left-=metres;return left<=1e-7;
 }};
}

export function foothillHabitat(p){
 const t=fieldTerrain(p.x,p.z),b=t.brook;
 if(b.wet||!['path','grass','shore'].includes(t.type))return null;
 return (b.active&&b.distance-b.width<3.0||t.type==='shore')?'water-edge':'dry';
}

// A new traveller can bypass the valley frog. Introduce tougher species
// through availability only; the same species retains its original stats.
export function foothillEnemyEligible(id,rank){
 if(id==='frog')return true;
 if(id==='mouse')return rank>=2;
 if(id==='crab'||id==='kodama')return rank>=3;
 return rank>=4;
}

// Heading is measured from accepted movement, never the camera or input.
// Try the straight approach first; narrow detours can avoid a tree or rock.
const ANGLES=[0,.24,-.24,.45,-.45,.64,-.64];
const GAPS=[3.65,3.4,3.2];
export function foothillEncounterSite(hero,heading,{obstacles,spawnObstacles,encounterTrees,height,safe=()=>false,random=Math.random,handled=[],onlyRare=false,rank=1}){
 if(safe(hero)||fieldBrook(hero.x,hero.z).wet)return null;
 const len=Math.hypot(...heading);
 if(len<1e-6)return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 const eligible=id=>foothillEnemyEligible(id,rank);
 if(onlyRare&&(rank<4||!rareEncounterNearby('field',hero,3.71,handled)))return null;
 const rolls=new Map();
 for(const angle of ANGLES){
  const c=Math.cos(angle),s=Math.sin(angle),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of GAPS){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z};
   const rare=rank>=4?encounterRareChoice('field',p,{handled,random,onlyRare,rolls}):null;
   if(onlyRare&&!rare)continue;
   const aquatic=waterEnemyCandidate('field','field',hero,p,rare,{height,obstacles,spawnObstacles,safe,random,eligible,waterAt:(X,Z)=>{
    if(X<FIELD_BOUNDS.w||X>FIELD_BOUNDS.e||Z<FIELD_BOUNDS.n||Z>FIELD_BOUNDS.s)return null;
    const t=fieldTerrain(X,Z);return t.type==='sea'?{kind:'sea',y:SHORE_LEVEL}:t.brook.wet&&!t.brook.shallow?{kind:'fresh',y:t.brook.y}:null;
   }});
   if(aquatic)return aquatic;
   const habitat=foothillHabitat(p);
   if(!habitat||safe(p)||!fieldWalkable(x,z)||Math.abs(height(x,z)-y)>.66||
      obstacles?.blocks(x,z,x,z,.25))continue;
   if([.25,.5,.75].some(k=>fieldBrook(hero.x+dx*gap*k,hero.z+dz*gap*k).wet))continue;
   const dest={...hero};
   const travelled=stepField(dest,dx,dz,gap,obstacles);
   if(travelled<gap-.02||Math.hypot(dest.x-x,dest.z-z)>.02)continue;
   const kind=habitat==='water-edge'?(fieldTerrain(x,z).type==='shore'?'coast':'water'):forwardWood(hero,p,heading,encounterTrees)?'wood':'grass';
   const enemy=rare?.enemy??chooseHabitatEnemy('field',kind,random,eligible)??'frog';
   if(!clearEncounterFootprint(p,{height,walkable:fieldWalkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe}))continue;
   return rare?rareEvent(rare,p):{id:'foothill-random-'+enemy,enemy,zone:'field',x,z,repeatable:true};
  }
 }
 return null;
}
