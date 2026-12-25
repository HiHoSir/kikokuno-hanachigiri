import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCombatClipEntries} from '../../game/field-combat-motion.mjs';
import {fieldBattleClips} from '../../game/field-combat-plan.mjs';
test('battle banks load at bounded concurrency without changing poses or tracks',async()=>{
 const clips=Object.fromEntries(fieldBattleClips.map((name,i)=>[name,{poseBank:name,track:name,count:1,firstFrame:0,seconds:1}]));
 let inflight=0,max=0,waistCalls=0;
 const bank=async name=>{
  inflight++;max=Math.max(max,inflight);
  await new Promise(resolve=>setTimeout(resolve,1));inflight--;
  const b=new ArrayBuffer(18),d=new DataView(b);
  d.setUint32(0,0x43324231,false);d.setUint32(4,1,true);d.setUint16(8,1,true);d.setUint16(10,13,true);
  d.setInt16(12,fieldBattleClips.indexOf(name)+1,true);
  return b;
 };
 const track=async name=>[{name}];
 const result=await loadCombatClipEntries({vertexCount:1,clips},bank,track,{applyFrames(){waistCalls++;}});
 assert.deepEqual(result.map(([name])=>name),fieldBattleClips);
 assert.equal(max,1);assert.equal(waistCalls,fieldBattleClips.length);
 for(const [i,[name,entry]] of result.entries()){
  assert.equal(entry.bank.data[0],i+1);assert.deepEqual(entry.track,[{name}]);
 }
});

import {bindGraphicsContext} from '../../game/graphics-context.mjs';
test('a lost graphics context requests restoration and can be paused without reloading',()=>{
 const canvas=new EventTarget(),state=bindGraphicsContext(canvas);
 assert.equal(state.lost,false);assert.equal(state.takeRestored(),false);
 const lost=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(lost);
 assert.equal(lost.defaultPrevented,true);assert.equal(state.lost,true);assert.equal(state.takeRestored(),false);
 canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(state.lost,false);assert.equal(state.takeRestored(),true);assert.equal(state.takeRestored(),false);
});
