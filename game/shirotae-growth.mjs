// Independent catch-up curve, without scaling enemies or changing Hizuki.
// Values at the expected final 40th rank follow the approved party role design.
import {heartToAdvance,battleReward} from './hero-growth.mjs?v=woodworkVillage1';
const early=[5,8,10,12,15,18,22,26,32,68,105,150,205,270];
export const shirotaeHeartToAdvance=level=>early[level-1]??heartToAdvance(level);
const initial={hp:36,mp:24,atk:9,def:7,speed:12,spellPower:16};
const rank40={hp:220,mp:125,atk:48,def:50,speed:65,spellPower:125};
const thresholds=[0];
for(let n=1;n<99;n++)thresholds.push(thresholds.at(-1)+shirotaeHeartToAdvance(n));
export const SHIROTAE_MAX_HEART=thresholds.at(-1);
export function shirotaeGrowth(heart=0){
 const total=Math.min(SHIROTAE_MAX_HEART,Math.max(0,Number.isFinite(heart)?Math.floor(heart):0));
 const i=thresholds.findLastIndex(n=>n<=total),level=i+1;
 return {level,next:level===99?null:thresholds[i+1]-total,...Object.fromEntries(Object.entries(initial).map(([key,value])=>[key,Math.round(value+(rank40[key]-value)*i/39)]))};
}
export function createShirotaeProgress(){return {heart:0,hp:initial.hp,mp:initial.mp};}
export function validShirotaeProgress(p){
 if(!p||!Number.isSafeInteger(p.heart)||p.heart<0||p.heart>SHIROTAE_MAX_HEART)return false;
 const {hp,mp}=shirotaeGrowth(p.heart);
 return Number.isSafeInteger(p.hp)&&p.hp>=0&&p.hp<=hp&&Number.isSafeInteger(p.mp)&&p.mp>=0&&p.mp<=mp;
}
export function settleShirotaeGrowth(progress,enemy,outcome,multiplier=1){
 const gain=Math.min(SHIROTAE_MAX_HEART-progress.heart,battleReward(0,enemy,outcome,multiplier).gain);
 const heart=progress.heart+gain,before=shirotaeGrowth(progress.heart),after=shirotaeGrowth(heart),promotedTo=after.level>before.level?after.level:null;
 return {heart,hp:promotedTo?after.hp:outcome==='lose'?progress.hp:Math.max(1,progress.hp),mp:promotedTo?after.mp:progress.mp,gain,promotedTo};
}
