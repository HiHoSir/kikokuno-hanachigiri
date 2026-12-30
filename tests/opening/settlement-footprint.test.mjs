import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../game/wind-field-model.mjs';
import {EAST_PORT_GATE,eastPortFieldOccupied} from '../../game/east-port-layout.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
const G=W.VILLAGE_GATES,progress={lakeCrossed:true,earthResolved:true,windStoryFlags:31};
test('bridge village is one compact marker, not two detached miniature villages',()=>{
 assert.ok(Math.hypot(G.southField.x-G.northField.x,G.southField.z-G.northField.z)<11);
 assert.ok(W.windWalkable(186,131));
 assert.ok(W.windWalkable(189,112), 'former full-sized occupied strip is real traversable field');
 const homes=W.WIND_STRUCTURES.filter(q=>q.id.startsWith('bridge-village-proxy'));
 assert.ok(homes.length>=3);
 for(const h of homes)assert.ok(W.bridgeVillageFieldOccupied(h),h.id);
 assert.ok(Math.max(...homes.map(h=>h.z))-Math.min(...homes.map(h=>h.z))<7);
});
test('east field marker does not occupy the entire island',()=>{
 assert.ok(!eastPortFieldOccupied({x:225,z:46}));
 assert.ok(W.windWalkable(222,64),'ordinary land outside the compact symbol remains explorable');
 assert.ok(W.windWalkable(W.WIND_PIER.b.x-.5,W.WIND_PIER.b.z),'independent field port has walkable deck');
});
test('each field contact is crossed physically at the center and at both sides',()=>{
 for(const r of walkingRoutes('windfield',progress).filter(r=>['bridge-village-enter-south','bridge-village-enter-north','east-port-enter','east-port-enter-harbor'].includes(r.id))){
  assert.ok(r.halfWidth<=1.25,r.id);
  const [u,v]=r.through;
  for(const offset of [-.55,0,.55]){
   let p={x:r.at.x-u*.45-v*offset,z:r.at.z-v*.45+u*offset},from={...p};
   assert.ok(W.windWalkable(p.x,p.z),r.id+' starting point');
   W.walkWind(p,u,v,.68,null);
   assert.equal(walkingTransition('windfield',from,p,progress)?.id,r.id+'',r.id+' walking across contact');
  }
 }
});

import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
test('new field saves on reopened land do not migrate into the local village',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 for(const p of [{x:189,z:112},{x:222,z:64}]){
  const save={zone:'world',...W.toContinuousWorld(p),face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
  assert.ok(writeSuspend(storage,save));assert.deepEqual(loadSuspend(storage),save);
 }
});
