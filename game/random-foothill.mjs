import {fieldBrook,fieldTerrain,fieldWalkable,stepField} from './northeast-field.mjs?v=walkAssist1';
import {chooseHabitatEnemy,encounterRadius,clearEncounterFootprint,forwardWood,encounterRareChoice,rareEncounterNearby,rareEvent} from './encounter-habitats.mjs?v=cameraClear1';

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
 if(b.wet||!['path','grass'].includes(t.type))return null;
 return b.active&&b.distance-b.width<2?'water-edge':'dry';
}

// Heading is measured from accepted movement, never the camera or input.
// Try the straight approach first; narrow detours can avoid a tree or rock.
const ANGLES=[0,.24,-.24,.45,-.45,.64,-.64];
const GAPS=[3.65,3.4,3.2];
export function foothillEncounterSite(hero,heading,{obstacles,spawnObstacles,encounterTrees,height,safe=()=>false,random=Math.random,handled=[],onlyRare=false}){
 if(safe(hero)||fieldBrook(hero.x,hero.z).wet)return null;
 const len=Math.hypot(...heading);
 if(len<1e-6)return null;
 const ux=heading[0]/len,uz=heading[1]/len,y=height(hero.x,hero.z);
 if(onlyRare&&!rareEncounterNearby('field',hero,3.71,handled))return null;
 const rolls=new Map();
 for(const angle of ANGLES){
  const c=Math.cos(angle),s=Math.sin(angle),dx=ux*c-uz*s,dz=ux*s+uz*c;
  for(const gap of GAPS){
   const x=hero.x+dx*gap,z=hero.z+dz*gap,p={x,z};
   const rare=encounterRareChoice('field',p,{handled,random,onlyRare,rolls});
   if(onlyRare&&!rare)continue;
   const habitat=foothillHabitat(p);
   if(!habitat||safe(p)||!fieldWalkable(x,z)||Math.abs(height(x,z)-y)>.66||
      obstacles?.blocks(x,z,x,z,.25))continue;
   if([.25,.5,.75].some(k=>fieldBrook(hero.x+dx*gap*k,hero.z+dz*gap*k).wet))continue;
   const dest={...hero};
   const travelled=stepField(dest,dx,dz,gap,obstacles);
   if(travelled<gap-.02||Math.hypot(dest.x-x,dest.z-z)>.02)continue;
   const kind=habitat==='water-edge'?'water':forwardWood(hero,p,heading,encounterTrees)?'wood':'grass';
   const enemy=rare?.enemy??chooseHabitatEnemy('field',kind,random);
   if(!clearEncounterFootprint(p,{height,walkable:fieldWalkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe}))continue;
   return rare?rareEvent(rare,p):{id:'foothill-random-'+enemy,enemy,zone:'field',x,z,repeatable:true};
  }
 }
 return null;
}
