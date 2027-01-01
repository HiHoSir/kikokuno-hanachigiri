// Derived only from existing saved milestones and actor rank. No visible
// stat, notification, repeatable farming, or new save data.
import {bondInstruments} from './bond-instruments.mjs?v=firstAwakening1';
const clamp01=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
export function hiddenFortune(progress={}){
 const luck=clamp01(((progress.level??1)-1)/39);
 const ids=new Set(progress.handled??[]);
 const deeds=Number(progress.gateStory==='helped')+bondInstruments(progress).length+Number(ids.has('kyubi-shell-reunion'));
 return {luck,virtue:clamp01(deeds/8)};
}
const fortuneWeight=f=>.5*clamp01(f?.luck)+.5*clamp01(f?.virtue);
export const fortunateCriticalChance=(base=.025,fortune)=>Math.min(1,base+.015*fortuneWeight(fortune));
export const fortunateDropMultiplier=(base=1,fortune)=>base*(1+.15*fortuneWeight(fortune));
