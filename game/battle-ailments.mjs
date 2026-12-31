// Battle-only states. A duration is an opportunity counter for action effects,
// and an end-of-round counter for poison. No mutable state or save fields.
export const AILMENTS=Object.freeze({
 poison:Object.freeze({label:'毒',turns:3}),
 sleep:Object.freeze({label:'眠り',turns:2}),
 paralysis:Object.freeze({label:'麻痺',turns:2}),
 dazzle:Object.freeze({label:'幻惑',turns:3})
});
export const ailmentLabels=(row={})=>Object.keys(AILMENTS).filter(id=>row[id]>0).map(id=>AILMENTS[id].label);
export function applyAilment(row={},id,turns=AILMENTS[id]?.turns){
 if(!Object.hasOwn(AILMENTS,id)||!Number.isSafeInteger(turns)||turns<=0)return row;
 return {...row,[id]:Math.max(row[id]??0,turns)};
}
export function clearAilments(row={},ids='all'){
 if(ids==='all')return {};
 return Object.fromEntries(Object.entries(row).filter(([id])=>!ids.includes(id)));
}
export const hasCurableAilment=(row={},ids='all')=>Object.keys(AILMENTS).some(id=>row[id]>0&&(ids==='all'||ids.includes(id)));
function decrement(row,ids){
 const next={...row};
 for(const id of ids)if(next[id]>0){next[id]--;if(next[id]===0)delete next[id];}
 return next;
}
export function beginAilmentAction(row={},random=Math.random){
 const skip=row.sleep>0?'sleep':row.paralysis>0&&random()<.30?'paralysis':null;
 return {ailments:decrement(row,['sleep','paralysis','dazzle']),skip,dazzled:row.dazzle>0};
}
export const physicalHitAilments=(row={})=>clearAilments(row,['sleep']);
export function endAilmentRound(row={},maxHP=0){
 return {ailments:decrement(row,['poison']),damage:row.poison>0?Math.max(1,Math.ceil(maxHP*.05)):0};
}
