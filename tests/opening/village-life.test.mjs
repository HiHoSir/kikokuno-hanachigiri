import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EAST_PORT_PEOPLE,eastPortBlocks} from '../../game/east-port-layout.mjs';
import {BRIDGE_VILLAGE_PEOPLE,bridgeVillageBlocks} from '../../game/wind-village-layout.mjs';
import {eastPortWalkable,bridgeVillageWalkable} from '../../game/wind-field-model.mjs';
import {windAction,windMarkers} from '../../game/wind-field.mjs';
const child=EAST_PORT_PEOPLE[0];
test('a resident vacates authored collision only when live positions are supplied',()=>{
 const live=new Map(EAST_PORT_PEOPLE.map(n=>[n.id,{...n}]));
 live.get(child.id).x=219.8;live.get(child.id).z=53.4;
 assert.equal(eastPortWalkable(child.x,child.z,.16),false);
 assert.equal(eastPortWalkable(child.x,child.z,.16,live),true);
 assert.equal(eastPortBlocks(live.get(child.id),.16,live),true);
 const west=BRIDGE_VILLAGE_PEOPLE[2], positions=new Map(BRIDGE_VILLAGE_PEOPLE.map(n=>[n.id,{...n}]));
 positions.get(west.id).x+=1;
 assert.equal(bridgeVillageBlocks(west,.16,positions),false);
});
test('moving NPC marker and action use live position but preserve ID and story data',()=>{
 const live=new Map([[child.id,{...child,x:219.8,z:53.4}]]);
 const p={x:219,z:53.5};
 assert.equal(windAction(p,[1,0],'east-port',[],undefined,undefined,live)?.id,child.id);
 assert.equal(windAction(p,[1,0],'east-port',[],undefined,undefined,live)?.x,219.8);
 assert.ok(windMarkers(p,'east-port',[],live).includes(child.id));
});

test('authored everyday routes remain on safe dry footpaths and avoid other residents',async()=>{
 const {VILLAGE_LIFE,createVillageRoutine,villageResidentBlocks}=await import('../../game/village-life.mjs');
 const {stepPatrol}=await import('../../game/lake-resident-walk.mjs');
 for(const [people,walk] of [[EAST_PORT_PEOPLE,eastPortWalkable],[BRIDGE_VILLAGE_PEOPLE,bridgeVillageWalkable]]){
  const positions=new Map(people.map(n=>[n.id,{...n}]));
  for(const n of people){
   const state=createVillageRoutine(n);
   if(!VILLAGE_LIFE[n.id]){assert.equal(state,null);continue;}
   assert.ok(state);
   const canStep=(_s,q)=>walk(q.x,q.z,.24,null)&&!villageResidentBlocks(people,positions,n.x,n.z,q.x,q.z,.24,undefined,n.id);
   for(let i=0;i<=24;i++){const end=state.route[1],q={x:n.x+(end.x-n.x)*i/24,z:n.z+(end.z-n.z)*i/24};assert.ok(canStep(state,q),n.id);}
   const home={x:state.x,z:state.z};for(let i=0;i<160;i++)stepPatrol(state,.05,{x:0,z:0},canStep,false);
   assert.ok(Math.hypot(state.x-home.x,state.z-home.z)>.3,n.id);
   const before={x:state.x,z:state.z};
   stepPatrol(state,.05,{x:0,z:0},canStep,true);assert.deepEqual({x:state.x,z:state.z},before);
   stepPatrol(state,.05,{x:state.x,z:state.z},canStep,false);assert.deepEqual({x:state.x,z:state.z},before);
  }
 }
});

test('the current body can be passed only through normal held-input assistance and never blocks the old home',async()=>{
 const {villageResidentBlocks}=await import('../../game/village-life.mjs');
 const living=new Map([[child.id,{...child,x:219.8,z:53.4}]]);
 assert.equal(villageResidentBlocks([child],living,220.6,53.4,219.9,53.4,.16),true);
 assert.equal(villageResidentBlocks([child],living,222.2,54.45,child.x,child.z,.16),false);
 assert.equal(villageResidentBlocks([child],living,220.6,53.4,219.9,53.4,.16,{footRadius:.13,npcContact:id=>id===child.id}),false);
 assert.equal(villageResidentBlocks([child],living,219.81,53.4,220.3,53.4,.16),false);
});
