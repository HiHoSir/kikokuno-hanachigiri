import {WIND_ENEMY_DEFS,WIND_HABITAT_POOLS,WIND_BELL_SITE} from './wind-enemies.mjs?v=gearExplore1';
import {enemySizeRadius} from './enemy-sizes.mjs?v=yokaiTwoMetres1';
// Ordinary foes use geography in front of the player; rare foes require BOTH a
// small mapped footing and the direction of actual accepted movement.
const pools={
 wind:WIND_HABITAT_POOLS,
 field:{grass:[['mouse',65],['frog',15],['kodama',20]],wood:[['kodama',65],['mouse',35]],water:[['crab',65],['frog',15],['kawahime',20]],cliff:[['mouse',70],['kodama',30]]},
 world:{grass:[['susuki',50],['tanuki',35],['mouse',15]],wood:[['kodama',45],['tanuki',40],['susuki',15]],water:[['crab',55],['kawahime',45]],cliff:[['nurikabe',70],['tanuki',30]]},
 east:{grass:[['tanuki',45],['moguri',40],['susuki',15]],wood:[['tanuki',55],['kodama',25],['moguri',20]],water:[['kawahime',70],['crab',30]],cliff:[['nurikabe',65],['moguri',35]]},
 clay:{clay:[['moguri',75],['nurikabe',25]],water:[['crab',45],['kawahime',55]],cliff:[['nurikabe',65],['moguri',35]]}
};
// Conservative swept horizontal radius (half sprite width + motion margin).
// Never use the narrower contact shadow as the visible body radius.
export const encounterRadius=id=>id==='windWoman'?enemySizeRadius(id):WIND_ENEMY_DEFS[id]?.radius??enemySizeRadius(id);
export function chooseHabitatEnemy(region,habitat,random=Math.random){
 const entries=pools[region]?.[habitat]??pools[region]?.grass??pools.clay.clay;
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
 WIND_BELL_SITE,
 {id:'rare-mirror-spirit',enemy:'mirrorSpirit',zone:'field',at:{x:-6,z:5},radius:.60,forward:[0,-1],hint:'沢沿いの苔石から上流を見ると、水面に人影が映ることがある。'},
 {id:'rare-stone-princess',enemy:'stonePrincess',zone:'clay',at:{x:8.5,z:8.5},radius:.60,forward:[.7788768458515015,-.6271768960958434],hint:'採掘場の泉の西の岩場から斜め奥を向くと、淡い琥珀色の石花が光る。'}
]);
export function rareEncounterCondition(zone,hero,heading){
 const len=Math.hypot(...heading);if(!Number.isFinite(len)||len<1e-6)return null;
 return RARE_ENCOUNTERS.find(r=>r.zone===zone&&Math.hypot(hero.x-r.at.x,hero.z-r.at.z)<=r.radius&&(heading[0]*r.forward[0]+heading[1]*r.forward[1])/len>=Math.cos(Math.PI/8))??null;
}
// First discovery is guaranteed only when safely placed; rediscovery remains rare.
export function encounterRareChoice(zone,hero,heading,{handled=[],random=Math.random,onlyRare=false}={}){
 const rare=rareEncounterCondition(zone,hero,heading);if(!rare)return null;
 const seen=handled.includes(rare.id);
 if(seen&&(onlyRare||random()>=.05))return null;
 return {...rare,repeatable:seen};
}
export const rareEvent=(r,p)=>({id:r.id,enemy:r.enemy,zone:r.zone,x:p.x,z:p.z,repeatable:r.repeatable});
