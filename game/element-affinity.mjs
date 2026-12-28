// Natural elements and their inverse relationships, in integer percentages.
// A missing element means neutral. Ally defense deliberately uses a separate
// explicit equipment/defensive-art map, never the enemy affinity table.
export const ELEMENTS=Object.freeze(['water','earth','wind','wood','fire','ice','thunder','light']);
export const ELEMENT_LABELS=Object.freeze({water:'水',earth:'大地',wind:'風',wood:'木',fire:'火',ice:'氷',thunder:'雷',light:'光'});
export const ELEMENT_ADVANTAGES=Object.freeze(Object.fromEntries(Object.entries({
 water:['fire','earth'],earth:['wind','thunder'],wind:['fire'],wood:['earth'],
 fire:['wood','ice'],ice:['water'],thunder:['water'],light:[]
}).map(([id,targets])=>[id,Object.freeze(targets)])));
export function affinityPercent(attack,defender,corrupted=false){
 if(!ELEMENTS.includes(attack))return 100;
 if(attack==='light'&&corrupted===true)return 130;
 if(!ELEMENTS.includes(defender))return 100;
 if(ELEMENT_ADVANTAGES[attack].includes(defender))return 130;
 if(attack===defender||ELEMENT_ADVANTAGES[defender].includes(attack))return 70;
 return 100;
}
const scaled=(amount,percent)=>amount>0?Math.max(1,Math.round(amount*percent/100)):0;
export const elementalDamage=(amount,element,target,corrupted=false)=>scaled(amount,affinityPercent(element,target,corrupted));
export function affinityNotice(element,enemy){
 const p=affinityPercent(element,enemy?.element,enemy?.corrupted);
 return p>100?' 弱点を突いた。':p<100?' 効きにくい。':'';
}
const defensePercent=(element,defense)=>{
 const p=defense?.[element];
 return ELEMENTS.includes(element)&&Number.isFinite(p)?Math.max(0,Math.min(100,p)):100;
};
// Both sources are explicit percentage multipliers, not character elements.
export function incomingElementalDamage(amount,element,equipmentDefense,activeDefense){
 return scaled(amount,defensePercent(element,equipmentDefense)*defensePercent(element,activeDefense)/100);
}
