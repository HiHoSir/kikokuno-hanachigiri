import test from 'node:test';
import assert from 'node:assert/strict';
import {gearGoodsForRegion,gearPurchase,equipmentEmpty,selectEquipment,canEquipGear} from '../../game/equipment.mjs';
import {WOODWORK_VILLAGE,woodworkVillageWalkable} from '../../game/woodwork-village-layout.mjs';
import {roomTemplateFor,crossedRoomEntrance} from '../../game/room-entrances.mjs';
import {roomServiceIdentity} from '../../game/npc-narrative.mjs';
import {roomStaffProfile} from '../../game/runtime/lake-interior-3d/staff-identity.mjs';
test('woodwork gear shop has an actual accessible registered frontage, service and distinct staff',()=>{
 const p=WOODWORK_VILLAGE.plots.find(b=>b.id==='woodwork-gear');
 assert.ok(p);assert.equal(p.template,'gear');
 assert.equal(roomTemplateFor('woodwork-village',p.id),'gear');
 assert.ok(woodworkVillageWalkable(p.door.x,p.door.z));
 assert.equal(crossedRoomEntrance('woodwork-village',{x:p.door.x,z:p.door.z+.2},{x:p.door.x,z:p.door.front+.3}).id,p.id);
 assert.equal(roomServiceIdentity('woodwork-village',p.id,'gear').kind,'gear');
 assert.ok(roomStaffProfile('woodwork-village',p.id,'gear'));
});
test('forest stock offers both an affordable bridge-tier and meaningful premium alternatives for each actor',()=>{
 const forest=gearGoodsForRegion('woodwork-village'),bridge=gearGoodsForRegion('bridge-village');
 for(const actor of ['hizuki','shirotae'])for(const slot of ['weapon','armor','hands','feet']){
  const earlier=bridge.filter(g=>g.slot===slot&&canEquipGear(actor,g.id)),current=forest.filter(g=>g.slot===slot&&canEquipGear(actor,g.id));
  assert.ok(earlier.length&&current.length>=2,actor+' '+slot);
  const max=Math.max(...earlier.map(g=>g.bonus)),premium=current.find(g=>g.bonus>max);
  assert.ok(current.some(g=>g.bonus<=max)&&premium,actor+' '+slot);
  assert.ok(premium.price>Math.min(...current.map(g=>g.price)));
  const r=gearPurchase(premium.price,equipmentEmpty(),premium.id);
  assert.ok(r.changed);assert.equal(r.money,0);assert.ok(selectEquipment(r.equipment,slot,premium.id,actor));
 }
 assert.ok(forest.some(g=>g.element==='wood'&&g.slot==='weapon'));
 assert.ok(!bridge.some(g=>g.id==='greatTachi'));
});
test('existing outdoor saves under the new building recover nearby without losing progress',async()=>{
 const {loadSuspend,SUSPEND_KEY}=await import('../../game/suspend.mjs');
 const {createShirotaeProgress}=await import('../../game/shirotae-growth.mjs');
 const p=WOODWORK_VILLAGE.plots.find(b=>b.id==='woodwork-gear');
 const state={version:1,zone:'woodwork-village',x:p.x,z:p.z,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,windFlags:31,shirotaeProgress:createShirotaeProgress(),heart:150,money:100,handled:['mizuchi-boss','earth-guardian','wind-tengu','woodwork-intro'],innerVesselDock:'forest',lastInn:'woodwork-inn'};
 const restored=loadSuspend({getItem:k=>k===SUSPEND_KEY?JSON.stringify(state):null});
 assert.ok(restored);assert.ok(woodworkVillageWalkable(restored.x,restored.z));assert.equal(restored.money,100);assert.deepEqual(restored.handled,state.handled);
});
