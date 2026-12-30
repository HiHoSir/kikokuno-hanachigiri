// One joined roster describes the state shown by Strength, Arts and recovery.
// The real actor's progression and equipped stats are never borrowed from the leader.
import {equippedActor} from './equipment.mjs?v=woodworkVillage1';
import {statusValues} from './status-panel.mjs?v=statuspanel1';
import {spellHealing} from './combat-arts.mjs?v=enemyRegions1';
import {villagerRelief} from './lake-economy.mjs?v=enemyRegions1';
export function partyStatusView(party,equipment,selected){
 const member=party.find(m=>m.id===selected)??party[0];
 if(!member)return null;
 const stats=equippedActor(member.base,equipment,member.id);
 return {member,stats,values:{level:String(stats.level),...statusValues(stats,member.vitals),heart:String(member.heart??0),next:stats.next===null?'上限':String(stats.next)}};
}
export function partyArtView(party,equipment,selected){
 const source=partyStatusView(party,equipment,selected);if(!source)return [];
 const {member,stats}=source;
 return Object.entries(member.arts??{}).filter(([,art])=>stats.level>=art.rank).map(([id,art])=>{
  const targets=art.kind==='heal'&&member.vitals.hp>0&&member.vitals.mp>=art.cost?party.filter(to=>to.vitals.hp>0&&to.vitals.hp<equippedActor(to.base,equipment,to.id).hp).map(to=>to.id):[];
  return {id,...art,targets,enabled:targets.length>0};
 });
}
export function partyRecovery(party,equipment,sourceId,artId,targetId){
 const source=party.find(m=>m.id===sourceId),target=party.find(m=>m.id===targetId);
 if(!source||!target)return null;
 const art=partyArtView(party,equipment,sourceId).find(a=>a.id===artId);
 if(!art?.targets.includes(targetId))return null;
 const caster=equippedActor(source.base,equipment,source.id),recipient=equippedActor(target.base,equipment,target.id);
 const amount=Math.min(recipient.hp-target.vitals.hp,spellHealing(caster.spellPower));
 const patches={[sourceId]:{mp:source.vitals.mp-art.cost}};
 patches[targetId]={...patches[targetId],hp:target.vitals.hp+amount};
 return {amount,patches};
}
export function partyRestView(party,equipment,hp,mp){
 return Object.fromEntries(party.flatMap(member=>{
  const max=equippedActor(member.base,equipment,member.id),v=member.vitals;
  const next={hp:Math.min(max.hp,v.hp+hp),mp:Math.min(max.mp,v.mp+mp)};
  return next.hp===v.hp&&next.mp===v.mp?[]:[[member.id,next]];
 }));
}

// Same existing hardship floor, shared by every inn and the joined roster.
export function innReliefPatches(money,party,equipment){
 return Object.fromEntries(party.flatMap(member=>{
  const v=member.vitals,next=villagerRelief(money,v,equippedActor(member.base,equipment,member.id));
  return next===v?[]:[[member.id,{hp:next.hp,mp:next.mp}]];
 }));
}

// The reusable water bottle is a key item, not part of carried consumables.
import {BAMBOO_FLASK_ID,BAMBOO_FLASK_HEAL} from './kyubi-shell-event.mjs?v=bambooFlask1';
export function bambooFlaskRecovery(handled,party,equipment,targetId){
 if(!handled.includes(BAMBOO_FLASK_ID))return null;
 const target=party.find(m=>m.id===targetId);if(!target||target.vitals.hp<=0)return null;
 const max=equippedActor(target.base,equipment,target.id).hp;
 const amount=Math.max(0,Math.min(BAMBOO_FLASK_HEAL,max-target.vitals.hp));
 return amount?{amount,patches:{[targetId]:{hp:target.vitals.hp+amount}}}:null;
}
