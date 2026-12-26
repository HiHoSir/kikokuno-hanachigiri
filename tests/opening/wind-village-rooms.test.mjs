import test from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGE_VILLAGE} from '../../game/wind-village-layout.mjs';
import {roomPlotFor,roomExteriorPoint,crossedRoomEntrance,isWindVillageRoom,roomTemplateFor} from '../../game/room-entrances.mjs';
import {innCheckpoint,BRIDGE_INN} from '../../game/inn-checkpoint.mjs';
import {canRecordAt,writeSuspend,loadSuspend,writeRecord,loadRecord} from '../../game/suspend.mjs';
import {toContinuousWorld,bridgeVillageWalkable} from '../../game/wind-field-model.mjs';
const storage=()=>({data:new Map(),getItem(k){return this.data.get(k)??null},setItem(k,v){this.data.set(k,v)}});
const state={zone:'bridge-village',face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian']};
test('six instance doors only belong to independent village map',()=>{
 for(const p of BRIDGE_VILLAGE.plots){
  assert.equal(roomPlotFor('windfield',p.id),undefined);assert.ok(isWindVillageRoom('bridge-village',p.id));assert.ok(roomTemplateFor('bridge-village',p.id));
  const w=roomPlotFor('bridge-village',p.id),d=w.door;
  assert.equal(crossedRoomEntrance('bridge-village',{x:d.x,z:d.front+.8},{x:d.x,z:d.front+.3})?.id,p.id);
  assert.ok(bridgeVillageWalkable(...Object.values(roomExteriorPoint('bridge-village',p.id)),.16));
 }
 assert.equal(roomTemplateFor('bridge-village','bridge-tool-shop'),'tea');assert.equal(roomTemplateFor('bridge-village','bridge-gear-shop'),'gear');assert.equal(roomTemplateFor('world','tea'),undefined);
});
test('village interior suspend preserves instance, location and return door',()=>{
 for(const p of BRIDGE_VILLAGE.plots){
  const s=storage(),pos=roomExteriorPoint('bridge-village',p.id),interior={id:p.id,x:100,z:100,heading:0};
  assert.ok(writeSuspend(s,{...state,...pos,interior}),p.id);
  assert.deepEqual(loadSuspend(s)?.interior,interior);assert.ok(!writeSuspend(storage(),{...state,x:pos.x+3,z:pos.z,interior}),p.id+' accepted distant interior');
 }
});
test('bridge inn record and defeat checkpoint use actual village never lake',()=>{
 const p=innCheckpoint(BRIDGE_INN);assert.equal(p.zone,'bridge-village');assert.equal(p.room,'bridge-inn');assert.ok(canRecordAt('bridge-village','bridge-inn'));assert.ok(!canRecordAt('bridge-village','bridge-tool-shop'));assert.ok(!canRecordAt('world','tea'));
 const s=storage(),interior={id:'bridge-inn',x:100,z:100,heading:0};
 assert.ok(writeRecord(s,{...state,...roomExteriorPoint('bridge-village','bridge-inn'),interior,lastInn:BRIDGE_INN}));assert.equal(loadRecord(s)?.lastInn,BRIDGE_INN);
});
test('new village buildings recover old exact saved positions without losing route',()=>{
 for(const p of BRIDGE_VILLAGE.plots){const storageValue=storage();storageValue.setItem('hanachigiri:story:suspend',JSON.stringify({...state,version:1,...toContinuousWorld(p),zone:'world'}));const safe=loadSuspend(storageValue);assert.ok(safe,p.id);assert.equal(safe.zone,'bridge-village');assert.ok(bridgeVillageWalkable(safe.x,safe.z,.16));}
});
