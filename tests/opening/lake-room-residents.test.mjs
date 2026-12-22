import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlans} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {roomResidents,roomTarget,blocksResident} from '../../prototypes/current/dist/lake-interior-3d/residents.mjs';
import {LAKE_RESIDENTS} from '../../game/lake-residents.mjs';

const plans=makePlans(JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url))).fish);
test('each room has one existing resident who can be approached and spoken to, without taking over existing actions',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const residents=roomResidents(id);
  assert.equal(residents.length,1,id);
  const [npc]=residents;
  assert.ok(LAKE_RESIDENTS.some(person=>person.asset===npc.asset),id);
  assert.ok(plan.clear(npc.x,npc.z),id);
  assert.ok(plan.clear(npc.approach.x,npc.approach.z),id);
  assert.ok(plan.path(...plan.spawn,npc.approach.x,npc.approach.z).length,id);
  assert.equal(roomTarget(plan,npc.approach,residents)?.resident,npc);
  assert.equal(roomTarget(plan,{x:plan.spawn[0],z:plan.spawn[1]},residents),null);
  for(const [title,x,z] of plan.targets)assert.equal(roomTarget(plan,{x,z},residents)?.title,title);
 }
});
test('room NPCs block passing through but never trap resumed player state',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const residents=roomResidents(id),[npc]=residents;
  assert.equal(blocksResident(plan,residents,npc.approach,npc),true,id);
  assert.equal(blocksResident(plan,residents,npc,npc.approach),false,id);
 }
});
