import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {sluiceBeat,gateFarmer,onSluiceDeck} from '../../game/sluice.mjs';
import {sampleRake,workPosePoint} from '../../game/valley-work.mjs';

test('both NPCs share one circular conversation distance, regardless of facing or approach angle',()=>{
 const cast=[[8.95,-4,0,'farmer'],[6.85,-7.40,0,'host']];
 for(const [x,z,,id] of cast){
  // A safe spot straight west on the lane is inside the circle; one step farther is not.
  for(const yaw of [0,1.57,3.14,-1.57]){
   assert.equal(resolveValleyInteraction({x:x-1.15,z,yaw},{cast,story:true,state:'unmet'})?.id,id);
   assert.notEqual(resolveValleyInteraction({x:x-1.35,z,yaw},{cast,story:true,state:'unmet'})?.id,id);
  }
 }
 assert.equal(resolveValleyInteraction({x:7.54,z:-3.16},{cast,story:true,state:'unmet'}),undefined);
 assert.equal(resolveValleyInteraction({x:9.57,z:-3.06},{cast,story:true,state:'unmet'}).id,'farmer');
 assert.equal(resolveValleyInteraction({x:9.57,z:-3.06},{cast,story:true,state:'asked'}).id,'help-gate');
 assert.equal(resolveValleyInteraction({x:8.42,z:-4.03},{cast,story:true,state:'asked'}).id,'farmer');
 assert.equal(resolveValleyInteraction({x:14.10,z:-3.1},{cast,story:true,state:'asked'}),undefined);
 assert.notEqual(resolveValleyInteraction({x:8.94,z:-6.21},{cast,story:true,state:'helped'})?.id,'host');
});

test('walkup checks choose the nearest person, using the current map placement',()=>{
 const cast=[[0,0,0,'farmer'],[1.7,0,0,'host']];
 const options={cast,story:false,state:'unmet'};
 assert.equal(resolveValleyInteraction({x:.5,z:0},options)?.id,'farmer');
 assert.equal(resolveValleyInteraction({x:1.15,z:0},options)?.id,'host');
 assert.equal(resolveValleyInteraction({x:.1,z:1.4},options),undefined);
 const comparison=[[9.48,-7.55,0,'farmer'],[6.85,-7.4,0,'host']];
 assert.equal(resolveValleyInteraction({x:9.48,z:-7.0},{cast:comparison})?.id,'farmer');
 assert.notEqual(resolveValleyInteraction({x:8.45,z:-3.90},{cast:comparison})?.id,'farmer');
});

test('the request refers to the work, and the invitation points to the house in view',()=>{
 assert.match(sluiceBeat('unmet').lines.join(''),/溝|枝/);
 assert.match(sluiceBeat('asked').lines.join(''),/すぐそこ|そこの家|目の前/);
 assert.ok(gateFarmer[2]>.75);
});

test('rake stroke is grounded, repeats, and the tool keeps contact with the moving hand',()=>{
 const grip=[-.2754,.536,.091], foot=[.14,.04,.05];
 const a=sampleRake(.14,'unmet'),b=sampleRake(1.12,'unmet');
 assert.ok(Math.hypot(...a.tip.map((v,i)=>v-b.tip[i]))>.29);
 for(const pose of [a,b,sampleRake(.72,'unmet')]){
  const [x,,z]=pose.tip,yaw=gateFarmer[2];
  const entry=[gateFarmer[0]+Math.cos(yaw)*x+Math.sin(yaw)*z,gateFarmer[1]-Math.sin(yaw)*x+Math.cos(yaw)*z];
  assert.equal(onSluiceDeck(...entry),false,'rake is aimed at the ditch, not the planks');
 }
 assert.deepEqual(a.grip,workPosePoint(grip,a,1));
 assert.deepEqual(b.grip,workPosePoint(grip,b,1));
 assert.deepEqual(workPosePoint(foot,b,0),foot);
 for(const state of ['asked','helped']){
  assert.deepEqual(sampleRake(.4,state),sampleRake(1.6,state));
  assert.deepEqual(sampleRake(.4,state),sampleRake(2.45,state),'the rake must not flick upward after the farmer stops working');
 }
});

test('the approved 3D farmer is posed around his actual rake, not replaced by a proxy',async()=>{
 const {buildWaterwork}=await import('../../game/valley-work.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const source=decodeElder(valleyAssetFor('farmer'));
 for(const soft of [true,false]){
  const worker=buildWaterwork(source,soft);
  assert.ok(worker);
  const base=source.getAttribute('position'),acted=worker.geometry.getAttribute('position');
  worker.update(.28,'unmet');
  assert.ok(Math.abs(acted.getZ(10948)-base.getZ(10948))>.12);
  const foot=Array.from({length:base.count},(_,i)=>i).find(i=>base.getY(i)<.035);
  assert.ok(Number.isInteger(foot));
  assert.equal(acted.getY(foot),base.getY(foot));
  const initial=worker.rake.children[1].position.clone();
  worker.update(1.22,'unmet');
  assert.ok(worker.rake.children[1].position.distanceTo(initial)>.13);
  assert.ok(acted.array.every(Number.isFinite));
  assert.ok(worker.geometry.getAttribute('normal').array.every(Number.isFinite));
 }
});
