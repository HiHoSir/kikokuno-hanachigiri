import {SEA_ENEMY_DEFS} from './sea-enemies.mjs?v=seaBattleTrial1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs';
import {WIND_ENEMY_DEFS} from './wind-enemies.mjs?v=enemyRegions1';
import {OPENING_HERO} from './opening-encounters.mjs?v=forestFallen1';
const MAX_LEVEL=99;
const rewards=Object.freeze({...Object.fromEntries(Object.entries({...WIND_ENEMY_DEFS,...FOREST_ENEMY_DEFS,...SEA_ENEMY_DEFS}).map(([id,e])=>[id,e.heart])),warajiSpirit:58,frog:8,mouse:6,crab:8,redCrab:17,susuki:9,kodama:8,kawahime:10,tanuki:12,nurikabe:13,moguri:16,mirrorSpirit:18,stonePrincess:28,mizuchi:36,guardian:62,tengu:108,forestWrath:156});
const increments={hp:6,mp:2,atk:2,def:1.5,speed:1.5,spellPower:2};
export const heartToAdvance=level=>level*level+9*level+16;
const thresholds=[0];
for(let n=1;n<MAX_LEVEL;n++)thresholds.push(thresholds.at(-1)+heartToAdvance(n));
export const MAX_HEART=thresholds.at(-1);
export function heroGrowth(heart=0){
 const i=thresholds.findLastIndex(n=>n<=heart),level=i+1;
 return {level,next:level===MAX_LEVEL?null:thresholds[i+1]-heart,
  ...Object.fromEntries(Object.entries(OPENING_HERO).map(([stat,value])=>[stat,Math.round(value+i*increments[stat])]))};
}
export function battleReward(heart,enemy,outcome,multiplier=1){
 const total=Math.min(MAX_HEART,heart+(outcome==='win'?Math.floor((Array.isArray(enemy)?enemy:[enemy]).reduce((sum,id)=>sum+(Object.hasOwn(rewards,id)?rewards[id]:0),0)*multiplier):0));
 const before=heroGrowth(heart).level,after=heroGrowth(total).level;
 return {gain:total-heart,total,promotedTo:after>before?after:null};
}

export function settleBattleGrowth(heart,enemy,outcome,vitals,multiplier=1){
 const reward=battleReward(heart,enemy,outcome,multiplier);
 const hero=heroGrowth(reward.total);
 const healed=reward.promotedTo!==null;
 return {reward,hero,vitals:healed?{...vitals,hp:hero.hp,mp:hero.mp}:vitals};
}
