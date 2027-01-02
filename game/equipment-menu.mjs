import {setMenuLayer} from './exploration-menu.mjs?v=menuOverlay1';
import {EQUIPMENT_SLOTS,GEAR_GOODS,equipmentActorSlots,equipmentCandidates,equipmentAvailable,previewGear,equipmentBaseName} from './equipment.mjs?v=lakeApproach1';
import {ITEM_DEFS,BAG_LIMIT,CARRY_LIMIT,carriedTotal,countItem} from './inventory.mjs?v=earlyRecovery2';
import {renderStatComparison,publicGearEffect} from './shop-menu.mjs?v=gearEffects1';
import {setRubyText} from './furigana.mjs?v=earlyRecovery2';
export function equipmentPageView(equipment,party,selection={}){
 const actor=party.find(p=>p.id===selection.actor)??party[0];if(!actor)return null;
 const slot=EQUIPMENT_SLOTS.find(s=>s.id===selection.slot)??EQUIPMENT_SLOTS[0];
 const worn=equipmentActorSlots(equipment,actor.id);
 const candidates=equipmentCandidates(equipment,slot.id,actor.id);
 const selected=candidates.find(c=>c.id===selection.id)??candidates.find(c=>c.id===worn[slot.id]);
 // Describe individual powers only. A hidden set bonus is a discovery
 // during battle, never a requirement or progress hint in this menu.
 const selectedEffect=publicGearEffect(selected);
 return {actor,slot,worn,candidates,selected,selectedEffect,comparison:selected?previewGear(actor.base,equipment,selected.id,actor.id,slot.id):null,
  parts:EQUIPMENT_SLOTS.map(s=>({id:s.id,label:s.label,name:GEAR_GOODS.find(g=>g.id===worn[s.id])?.name??equipmentBaseName(actor.id,s.id)}))};
}
export function inventoryTransferTargets(vitals,party,source,id){
 if(!Object.hasOwn(ITEM_DEFS,id))return [];
 return ['bag',...party.map(p=>p.id)].filter(target=>target!==source&&(target==='bag'?countItem(vitals,'bag',id)<BAG_LIMIT:carriedTotal(vitals,target)<CARRY_LIMIT));
}
const node=(parent,tag,cl,text)=>{
 const el=parent.ownerDocument.createElement(tag);if(cl)el.className=cl;if(text!==undefined)setRubyText(el,text);parent.append(el);return el;
};
export function renderEquipmentPage(container,{equipment,party,selection,onSelect,onEquip}){
 const v=equipmentPageView(equipment,party,selection);
 container.replaceChildren();if(!v)return;
 const left=node(container,'section','equip-parts'),right=node(container,'section','equip-candidates');
 const btn=(parent,text,fn,pressed=false,disabled=false,cls='')=>{
  const b=node(parent,'button','classic-button '+cls,text);b.type='button';b.disabled=disabled;b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b;
 };
 const members=node(left,'div','classic-tabs equip-party-tabs');
 for(const member of party)btn(members,member.name+' '+member.base.level+' 段',()=>onSelect({actor:member.id,slot:v.slot.id}),member.id===v.actor.id).dataset.equipActor=member.id;
 const parts=node(left,'div','equip-parts-list');
 for(const part of v.parts){
  const b=btn(parts,part.label,()=>onSelect({actor:v.actor.id,slot:part.id,overlay:true}),part.id===v.slot.id,false,'equip-part');
  b.dataset.equipSlot=part.id;b.replaceChildren();node(b,'small','equip-part-label',part.label);node(b,'strong','equip-part-value',part.name);
 }
 node(right,'h4','classic-pane-title','変更先　'+v.slot.label);
 const choices=node(right,'div','equip-choice-list');
 for(const c of v.candidates){
  const worn=v.worn[v.slot.id]===c.id;
  const b=btn(choices,c.name,()=>onSelect({actor:v.actor.id,slot:v.slot.id,id:c.id,overlay:true}),c.id===v.selected?.id,false,'classic-row');
  b.dataset.equipChoice=c.id??'none';b.replaceChildren();
  const label=node(b,'span','classic-row-left');node(label,'strong','',c.name);
  // List the authored basic bonus and public powers before choosing a row.
  if(c.description)node(label,'small','classic-desc',c.description);
  if(worn)node(b,'small','classic-price','装備中');
  else if(c.id!==null)node(b,'small','classic-price',equipmentAvailable(equipment,c.id)+' 個');
 }
 const comparison=node(right,'div','equip-comparison');
 renderStatComparison(comparison,v.comparison);
 if(v.selectedEffect)node(comparison,'small','classic-desc','効果：'+v.selectedEffect);
 const actions=node(right,'div','equip-layer-actions');
 const apply=btn(actions,v.selected?.id===null&&v.actor.id==='shirotae'&&v.slot.id==='weapon'?'元に戻す':v.selected?.id===null?'外す':'装備する',()=>onEquip({actor:v.actor.id,slot:v.slot.id,id:v.selected.id,name:v.selected.name}),false,!v.selected||v.selected.id===v.worn[v.slot.id],'equip-confirm classic-primary');
 apply.dataset.equipConfirm='';
 const cancel=btn(actions,'戻る',()=>onSelect({actor:v.actor.id,slot:v.slot.id,id:v.selected?.id,overlay:false}),false,false,'equip-cancel');
 cancel.dataset.overlayCancel='';
 setMenuLayer(right,Boolean(selection.overlay),()=>onSelect({actor:v.actor.id,slot:v.slot.id,id:v.selected?.id,overlay:false}));
}
