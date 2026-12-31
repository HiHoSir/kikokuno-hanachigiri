import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {FOREST_VISION_SECONDS,forestVisionDuration,mountForestStoryVision} from '../../game/forest-story-vision.mjs';
test('chapter story effects have finite geometry, render only during their own cue, and clear shared GPU resources',()=>{
 for(const kind of Object.keys(FOREST_VISION_SECONDS))for(const reduced of [false,true]){
  const scene=new T.Scene(),dur=forestVisionDuration(kind,reduced),vision=mountForestStoryVision(scene,kind,(x,z)=>.2*x-.1*z);
  assert.ok(dur>0);assert.ok(!reduced||dur<FOREST_VISION_SECONDS[kind]);
  const group=scene.getObjectByName(kind);assert.ok(group);
  for(const age of [0,dur*.25,dur*.5,dur*.9,dur,dur+.1]){
   vision.update(age,reduced);assert.equal(group.visible,age<=dur);
   group.traverse(o=>{if(!o.isMesh)return;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));assert.ok(o.position.toArray().every(Number.isFinite));assert.ok(Number.isFinite(o.material.opacity));});
  }
  let g=0,m=0;const gs=new Set();group.traverse(o=>{if(!o.isMesh)return;if(!gs.has(o.geometry)){gs.add(o.geometry);o.geometry.addEventListener('dispose',()=>g++);}o.material.addEventListener('dispose',()=>m++);});vision.dispose();assert.equal(scene.getObjectByName(kind),undefined);assert.equal(g,gs.size);assert.ok(m>0);
 }
});

test('the short-lived story light and black thread stay legible through near mist while solid scenery still occludes them',()=>{
 for(const kind of Object.keys(FOREST_VISION_SECONDS)){
  const scene=new T.Scene(),vision=mountForestStoryVision(scene,kind,()=>0);vision.update(forestVisionDuration(kind)*.5);
  const meshes=[];scene.getObjectByName(kind).traverse(o=>{if(o.isMesh)meshes.push(o)});
  assert.ok(meshes.length);
  for(const m of meshes){assert.equal(m.material.fog,false);assert.ok(m.renderOrder>5);assert.equal(m.material.depthTest,true);assert.equal(m.material.depthWrite,false);assert.equal(m.userData.staticShadowDisabled,true);}
  vision.dispose();
 }
});
