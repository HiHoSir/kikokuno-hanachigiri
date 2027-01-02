import {FOREST_ENEMY_DEFS,FOREST_HABITAT_POOLS} from './forest-enemies.mjs?v=hermitCoastEncounter1';
import {WIND_ENEMY_DEFS,WIND_HABITAT_POOLS,WIND_CORRIDOR_HABITAT_POOLS,WIND_BELL_SITE} from './wind-enemies.mjs?v=hermitCoastEncounter1';
import {enemySizeRadius} from './enemy-sizes.mjs?v=enemyRegions1';
// Ordinary and rare foes use the real spawn position in front of accepted movement.
// Rare sites describe natural encounter regions, not a precise hero position or compass heading.
const worldPools={grass:[['susuki',50],['tanuki',35],['mouse',15]],wood:[['kodama',45],['tanuki',40],['susuki',15]],water:[['crab',55],['kawahime',45]],coast:[['crab',65],['tanuki',35]],cliff:[['nurikabe',70],['tanuki',30]]};
const pools={
 forest:FOREST_HABITAT_POOLS,
 wind:WIND_HABITAT_POOLS,
 corridor:WIND_CORRIDOR_HABITAT_POOLS,
 field:{grass:[['mouse',65],['frog',15],['kodama',20]],wood:[['kodama',65],['mouse',35]],water:[['crab',45],['frog',15],['kawahime',40]],coast:[['crab',75],['mouse',25]],cliff:[['mouse',70],['kodama',30]]},
 // The worn approach to the lakeside village is a gentler terrestrial
 // habitat than the surrounding wild grassland. No rank scaling or travel gate.
 lakeApproach:{...worldPools,grass:[['frog',55],['mouse',45]],wood:[['mouse',75],['kodama',25]]},
 world:worldPools,
 east:{grass:[['tanuki',40],['moguri',50],['susuki',10]],wood:[['tanuki',45],['kodama',20],['moguri',35]],water:[['kawahime',70],['crab',30]],coast:[['crab',55],['tanuki',25],['moguri',20]],cliff:[['nurikabe',60],['moguri',40]]},
 clay:{clay:[['moguri',75],['nurikabe',25]],water:[['redCrab',45],['kawahime',55]],cliff:[['nurikabe',65],['moguri',35]]}
};
// Conservative swept horizontal radius (half sprite width + motion margin).
// Never use the narrower contact shadow as the visible body radius.
export const encounterRadius=id=>id==='windWoman'?enemySizeRadius(id):FOREST_ENEMY_DEFS[id]?Math.max(FOREST_ENEMY_DEFS[id].radius,enemySizeRadius(id)):WIND_ENEMY_DEFS[id]?.radius??enemySizeRadius(id);
export function chooseHabitatEnemy(region,habitat,random=Math.random,eligible=()=>true){
 const entries=(pools[region]?.[habitat]??pools[region]?.grass??pools.clay.clay).filter(([id])=>eligible(id));
 if(!entries.length)return null;
 let n=Math.max(0,Math.min(.999999,random()))*entries.reduce((s,e)=>s+e[1],0);
 for(const [id,w] of entries){if(n<w)return id;n-=w;}
 return entries.at(-1)[0];
}
export function clearEncounterFootprint(p,{height,walkable,obstacles,spawnObstacles,radius,slope=.32,safe}){
 const {x,z}=p,y=height(x,z);
 if(!Number.isFinite(y)||safe?.(p)||!walkable(x,z,radius)||obstacles?.blocks(x,z,x,z,radius)||spawnObstacles?.blocks(x,z,x,z,radius))return false;
 // Check circular margin, not merely the four compass points used for walking.
 for(const fraction of [.55,1])for(let i=0;i<12;i++){
  const a=i*Math.PI/6,X=x+Math.cos(a)*radius*fraction,Z=z+Math.sin(a)*radius*fraction,Y=height(X,Z);
  if(!Number.isFinite(Y)||Math.abs(Y-y)>slope||!walkable(X,Z,.025)||safe?.({x:X,z:Z}))return false;
 }
 return true;
}
export function forwardWood(hero,p,heading,trees=[]){
 const len=Math.hypot(...heading);if(!len)return false;
 return trees.some(t=>{
  const dx=t.x-hero.x,dz=t.z-hero.z,d=Math.hypot(dx,dz);
  return d>.25&&Math.hypot(t.x-p.x,t.z-p.z)<2.7&&(dx*heading[0]+dz*heading[1])/(len*d)>.45;
 });
}
export function cliffAhead(p,heading,height,terrain){
 const len=Math.hypot(...heading),y=height(p.x,p.z);
 if(!len)return false;
 for(const a of [0,.45,-.45])for(const d of [1.4,2.2]){
  const c=Math.cos(a),s=Math.sin(a),x=p.x+(heading[0]*c-heading[1]*s)*d/len,z=p.z+(heading[0]*s+heading[1]*c)*d/len;
  if(terrain?.(x,z)||height(x,z)-y>.95)return true;
 }
 return false;
}
export const RARE_ENCOUNTERS=Object.freeze([
 {...WIND_BELL_SITE,spawnAt:{x:211.97,z:50.38},spawnRadius:4.5},
 {id:'rare-mirror-spirit',enemy:'mirrorSpirit',zone:'field',at:{x:-6,z:5},forward:[0,-1],spawnAt:{x:-6,z:3.2},spawnRadius:4.5,hint:'沢沿いの苔石から上流を見ると、水面に人影が映ることがある。'},
 {id:'rare-stone-princess',enemy:'stonePrincess',zone:'clay',at:{x:8.5,z:8.5},forward:[.7788768458515015,-.6271768960958434],spawnAt:{x:9.12,z:6.76},spawnRadius:4.0,hint:'採掘場の泉の西の岩場から斜め奥を向くと、淡い琥珀色の石花が光る。'}
]);
export function rareEncounterCondition(zone,spawn){
 return RARE_ENCOUNTERS.find(r=>r.zone===zone&&Math.hypot(spawn.x-r.spawnAt.x,spawn.z-r.spawnAt.z)<=r.spawnRadius)??null;
}
// Cheap rejection before the swept candidate search on every walking frame.
export function rareEncounterNearby(zone,hero,reach,handled=[]){
 return RARE_ENCOUNTERS.some(r=>r.zone===zone&&!handled.includes(r.id)&&Math.hypot(hero.x-r.spawnAt.x,hero.z-r.spawnAt.z)<=reach+r.spawnRadius);
}
// Initial discovery is guaranteed at a safe spawn, repeat discovery remains
// 15% per attempt, never 15% per candidate in the same swept search.
export function encounterRareChoice(zone,spawn,{handled=[],random=Math.random,onlyRare=false,rolls=new Map()}={}){
 const rare=rareEncounterCondition(zone,spawn);if(!rare)return null;
 const seen=handled.includes(rare.id);
 if(seen){
  if(onlyRare)return null;
  if(!rolls.has(rare.id))rolls.set(rare.id,random()<.15);
  if(!rolls.get(rare.id))return null;
 }
 return {...rare,repeatable:seen};
}
export const rareEvent=(r,p)=>({id:r.id,enemy:r.enemy,zone:r.zone,x:p.x,z:p.z,repeatable:r.repeatable});

// Water is a valid enemy surface, not an extension of the player's walk mesh.
// Only aquatic or flying spirits/animals qualify. Terrain, props and safe areas
// remain real obstacles; a narrow brook may have dry banks under the model edge.
// Salt water and fresh water are different habitats, even when both are
// visually close to the player. Land on the beach uses the same coast pool.
const SURFACE_ENEMIES={
 fresh:new Set(['frog','crab','redCrab','kawahime','mirrorSpirit','sawaHime']),
 sea:new Set(['crab','kite','bell'])
};
export function waterEnemyCandidate(region,zone,hero,p,rare,{height,waterAt,obstacles,spawnObstacles,safe=()=>false,random=Math.random,eligible=()=>true}){
 const surface=waterAt(p.x,p.z),waterY=surface?.y,allowed=SURFACE_ENEMIES[surface?.kind];
 if(!allowed||!Number.isFinite(waterY)||safe(p)||height(p.x,p.z)>waterY+.08||Math.abs(height(hero.x,hero.z)-waterY)>1.25)return null;
 const entries=(pools[region]?.[surface.kind==='sea'?'coast':'water']??[]).filter(([id])=>allowed.has(id)&&eligible(id));
 let enemy=rare?.enemy;
 if(!enemy){if(!entries.length)return null;let n=Math.max(0,Math.min(.999999,random()))*entries.reduce((sum,e)=>sum+e[1],0);for(const [id,w] of entries){enemy=id;if(n<w)break;n-=w;}}
 if(!allowed.has(enemy)||!eligible(enemy))return null;
 const radius=encounterRadius(enemy);
 if(obstacles?.blocks(hero.x,hero.z,p.x,p.z,.10)||obstacles?.blocks(p.x,p.z,p.x,p.z,radius)||spawnObstacles?.blocks(p.x,p.z,p.x,p.z,radius))return null;
 for(const k of [.25,.5,.75]){const x=hero.x+(p.x-hero.x)*k,z=hero.z+(p.z-hero.z)*k;if(safe({x,z})||height(x,z)>Math.max(height(hero.x,hero.z),waterY)+.35)return null;}
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=p.x+Math.cos(a)*radius,z=p.z+Math.sin(a)*radius;
  if(safe({x,z})||height(x,z)>waterY+.65)return null;
 }
 return {...(rare?rareEvent(rare,p):{id:zone+'-random-'+enemy,enemy,zone,x:p.x,z:p.z,repeatable:true}),waterY};
}
