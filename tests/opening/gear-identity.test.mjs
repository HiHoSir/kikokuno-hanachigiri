import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {ACTOR_IDS} from '../../game/inventory.mjs';
import {incomingElementalDamage} from '../../game/element-affinity.mjs';
import {equipmentPageView} from '../../game/equipment-menu.mjs';
const base={atk:20,def:10,speed:15,level:5,spellPower:12};
const wear=(g,actor='hizuki')=>E.selectEquipment(E.grantEquipment(E.equipmentEmpty(),g.id),g.slot,g.id,actor);
const gear=id=>E.GEAR_GOODS.find(g=>g.id===id);
const attrs=(state,actor)=>{
 const a=E.equippedActor(base,state,actor);
 return JSON.stringify([a.atk,a.def,a.speed,a.weaponElement??null,Object.entries(a.elementDefense??{}).sort(),a.rareEffect??null,a.criticalChance??0,a.extraAttackChance??0,E.equipmentHeartMultiplier(state,actor),E.equipmentRareDropMultiplier(state,[actor]),E.equipmentRunMultiplier(state,true),E.encounterPaceMultiplier(state,[actor]),E.tsukumoSetCount(state,actor)]);
};
test('each interchangeable named gear item has a distinct actual equipment effect',()=>{
 const collisions=[];
 for(const actor of ACTOR_IDS)for(const slot of E.EQUIPMENT_SLOTS){
  const seen=new Map();
  for(const g of E.GEAR_GOODS.filter(g=>g.slot===slot.id&&E.canEquipGear(actor,g.id))){
   const state=wear(g,actor); assert.ok(state,g.id);
   const signature=attrs(state,actor);
   if(seen.has(signature))collisions.push(actor+'/'+slot.id+': '+seen.get(signature)+' = '+g.name);
   else seen.set(signature,g.name);
  }
 }
 assert.deepEqual(collisions,[]);
});
test('early hidden gear retains its primary bonus and gives a real terrain-specific resistance',()=>{
 for(const [id,stat,value,element] of [['trailTabi','speed',18,'earth'],['cottonBrace','def',12,'water']]){
  const g=gear(id),state=wear(g),a=E.equippedActor(base,state);
  assert.equal(a[stat],value,id);
  assert.equal(incomingElementalDamage(100,element,a.elementDefense),85,id);
  assert.equal(incomingElementalDamage(100,'fire',a.elementDefense),100,id);
  const view=equipmentPageView(state,[{id:'hizuki',name:'緋月',base}],{slot:g.slot,id:g.id});
  assert.match(view.selectedEffect,/15%軽減/);
  assert.equal(E.equipmentValid(state),true);
 }
});
test('tide charm trades some water protection for speed versus stream charm',()=>{
 const tide=E.equippedActor(base,wear(gear('tideCharm'))),stream=E.equippedActor(base,wear(gear('streamCharm')));
 assert.equal(tide.def,stream.def);
 assert.equal(tide.speed,stream.speed+1);
 assert.equal(incomingElementalDamage(100,'water',tide.elementDefense),75);
 assert.equal(incomingElementalDamage(100,'water',stream.elementDefense),70);
});

test('public equipment descriptions use only authored item powers, not calculated hidden bonuses',async()=>{
 const {publicGearEffect}=await import('../../game/shop-menu.mjs');
 assert.equal(publicGearEffect(gear('leatherHands')),null);
 assert.equal(publicGearEffect(gear('cottonBrace')),gear('cottonBrace').description);
 assert.equal(publicGearEffect(gear('earthBlade')),gear('earthBlade').description);
 assert.equal(publicGearEffect({description:'守備力 +2',setId:'secret',extraAttackChance:.2,hiddenFortune:3}),null);
 for(const id of Object.values(E.TSUKUMO_PARTS)){
  assert.doesNotMatch(publicGearEffect(gear(id))??'',/セット|追い撃ち|追い打ち|4部位|20%/);
 }
});
