import test from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGE_VILLAGE} from '../../game/wind-village-layout.mjs';
import {roomPlotFor,roomExteriorPoint,crossedRoomEntrance,isWindVillageRoom,roomTemplateFor} from '../../game/room-entrances.mjs';
import {innCheckpoint,BRIDGE_INN} from '../../game/inn-checkpoint.mjs';
import {canRecordAt,writeSuspend,loadSuspend,writeRecord,loadRecord} from '../../game/suspend.mjs';
import {toContinuousWorld,continuousWalkable,restoreWindRoadPosition} from '../../game/wind-field-model.mjs';
const storage=()=>({data:new Map(),getItem(k){return this.data.get(k)??null},setItem(k,v){this.data.set(k,v)}});
const state={zone:'world',face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian']};
test('six instance doors share templates but retain distinct ids both coordinate systems',()=>{
 for(const p of BRIDGE_VILLAGE.plots){
  assert.equal(roomPlotFor('windfield',p.id).id,p.id);assert.ok(isWindVillageRoom('world',p.id));assert.ok(roomTemplateFor('world',p.id));
  const w=roomPlotFor('world',p.id),d=w.door;
  assert.equal(crossedRoomEntrance('world',{x:d.x,z:d.front+.8},{x:d.x,z:d.front+.3})?.id,p.id);
  assert.ok(continuousWalkable(...Object.values(roomExteriorPoint('world',p.id)),.16,true,true));
 }
 assert.equal(roomTemplateFor('world','bridge-tool-shop'),'tea');assert.equal(roomTemplateFor('world','bridge-gear-shop'),'gear');assert.equal(roomTemplateFor('world','tea'),'tea');
});
test('village interior suspend preserves instance, location and return door',()=>{
 for(const p of BRIDGE_VILLAGE.plots){
  const s=storage(),pos=roomExteriorPoint('world',p.id),interior={id:p.id,x:100,z:100,heading:0};
  assert.ok(writeSuspend(s,{...state,...pos,interior}),p.id);
  assert.deepEqual(loadSuspend(s)?.interior,interior);assert.ok(!writeSuspend(storage(),{...state,x:pos.x+3,z:pos.z,interior}),p.id+' accepted distant interior');
 }
});
test('bridge inn record and defeat checkpoint use actual village never lake',()=>{
 const p=innCheckpoint(BRIDGE_INN);assert.equal(p.zone,'world');assert.equal(p.room,'bridge-inn');assert.ok(canRecordAt('world','bridge-inn'));assert.ok(!canRecordAt('world','bridge-tool-shop'));assert.ok(!canRecordAt('world','tea'));
 const s=storage(),interior={id:'bridge-inn',x:100,z:100,heading:0};
 assert.ok(writeRecord(s,{...state,...roomExteriorPoint('world','bridge-inn'),interior,lastInn:BRIDGE_INN}));assert.equal(loadRecord(s)?.lastInn,BRIDGE_INN);
});
test('new village buildings recover old exact saved positions without losing route',()=>{
 for(const p of BRIDGE_VILLAGE.plots){const x=toContinuousWorld(p),safe=restoreWindRoadPosition(x);assert.ok(safe,p.id);assert.ok(continuousWalkable(safe.x,safe.z,.16,true,true));}
});
