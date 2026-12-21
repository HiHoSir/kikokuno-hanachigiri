import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../../game/assets/three.mjs';
import {canWalk,step,terrain} from '../../game/world.mjs';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
import {sawaneFarmScene} from '../../game/sawane-crops.mjs';

test('the garden trial admits walking from the yard into each planted aisle without crossing a ridge',()=>{
 for(const x of [-5.155,-3.215,-.305]){
  const start={x,z:-8.3};
  assert.equal(canWalk(x,-10.4),false);
  assert.equal(canWalk(x,-10.4,.16,true),true);
  const m=step(start,0,-1,2.1,'ink',null,[],true);
  assert.ok(m>2);
  assert.equal(terrain(start.x,start.z).type,'garden');
  const across=step(start,1,0,.8,'ink',null,[],true);
  assert.ok(across<.3);
  assert.ok(step(start,0,1,2.2,'ink',null,[],true)>2);
 }
 assert.equal(canWalk(-9,-5,.16,true),false,'paddy remains closed');
});
test('inspection reveals three nearby crops and does not work from outside the garden',()=>{
 for(const [x,crop] of [[-5.155,'daikon'],[-3.215,'eggplant'],[-.305,'taro']]){
  const p={x,z:-10.4};
  assert.equal(resolveValleyInteraction(p),undefined);
  const s=resolveValleyInteraction(p,{garden:true});
  assert.equal(s?.crop,crop);
  assert.ok(s.lines[0].includes({daikon:'大根',eggplant:'ナス',taro:'里芋'}[crop]));
 }
 assert.equal(resolveValleyInteraction({x:-.305,z:-8.49},{garden:true}),undefined);
});
test('garden suspension resumes in the aisle, or by the yard when the trial is off',()=>{
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};
 const p={zone:'valley',x:-.305,z:-10.4,face:[0,-1],gateStory:'unmet',teaState:'ready',thanked:false,stoneSeen:false};
 assert.equal(writeSuspend(storage,p),false);
 assert.equal(writeSuspend(storage,p,true),true);
 assert.deepEqual(loadSuspend(storage,true),p);
 const normal=loadSuspend(storage);
 assert.ok(normal);
 assert.equal(normal.zone,'valley');
 assert.ok(canWalk(normal.x,normal.z));
 assert.notEqual(normal.z,p.z);
});
test('root, fruit and broad-leaf crops have visibly distinct geometry in the same beds',()=>{
 const scene=new Scene();
 sawaneFarmScene(scene,{ground:terrain,height:(x,z)=>terrain(x,z).y,bunds:true,garden:true});
 const types=['daikon','eggplant','taro'].map(c=>scene.getObjectByName('sawane-crop-'+c));
 assert.ok(types.every(o=>o?.isInstancedMesh&&o.count>5));
 const silhouettes=types.map(o=>{o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;return [max.x-min.x,max.y-min.y,max.z-min.z].map(v=>v.toFixed(2)).join(',')});
 assert.equal(new Set(silhouettes).size,3);
 assert.equal(scene.getObjectByName('sawane-leafy-vegetables'),undefined);
});
