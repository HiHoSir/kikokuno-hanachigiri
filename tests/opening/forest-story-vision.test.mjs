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
   vision.update(age,reduced);assert.equal(group.visible,age<=dur||kind==='flower-contract');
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

test('the flower-contract seal remains on its own dialogue page even after the animation duration',()=>{
 const s=new T.Scene(),v=mountForestStoryVision(s,'flower-contract',()=>0);v.update(forestVisionDuration('flower-contract')+5);
 const group=s.getObjectByName('flower-contract');assert.ok(group.visible);let luminous=false;group.traverse(o=>{if(o.isMesh&&o.geometry.type==='ShapeGeometry'&&o.material.opacity>.3)luminous=true;});assert.ok(luminous);v.dispose();assert.equal(s.getObjectByName('flower-contract'),undefined);
});

test('the first contract uses a story-only view that frames the tree root, woodcutter and seal on wide and narrow screens',async()=>{
 const {forestContractShot}=await import('../../game/forest-story-vision.mjs');
 const {forestLocalHeight}=await import('../../game/forest-dungeon-layout.mjs');
 const h=(x,z)=>forestLocalHeight('forest-sanctum',x,z);
 for(const aspect of [852/393,393/852]){
  const pose=forestContractShot(h,aspect),cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
  cam.position.fromArray(pose.eye);cam.lookAt(new T.Vector3(...pose.focus));cam.updateMatrixWorld();
  const projected= [{x:0,z:-2.1},{x:-3.1,z:3.7},{x:0,z:3.5},{x:-1.55,z:.8}].map(p=>new T.Vector3(p.x,h(p.x,p.z)+1,p.z).project(cam));
  for(const q of projected){assert.ok(Math.abs(q.x)<.98&&q.y>-.83&&q.y<.35&&q.z>0&&q.z<1,JSON.stringify(q));}
  assert.ok(cam.position.y>h(cam.position.x,cam.position.z)+1);
 }
});

test('the ritual threads have a transverse 3D section instead of edge-on ribbon cards',()=>{
 const s=new T.Scene(),v=mountForestStoryVision(s,'flower-contract',()=>0);v.update(forestVisionDuration('flower-contract')*.6);
 const threads=s.getObjectByName('flower-contract').children.filter(o=>o.geometry.type==='BufferGeometry');
 assert.equal(threads.length,4);
 for(const m of threads){const p=m.geometry.attributes.position;assert.equal(p.count,33*6);const ring=Array.from({length:6},(_,i)=>new T.Vector3().fromBufferAttribute(p,16*6+i));assert.ok(ring.some(q=>Math.abs(q.y-ring[0].y)>.02));assert.ok(ring.some(q=>Math.hypot(q.x-ring[0].x,q.z-ring[0].z)>.02));}
 v.dispose();
});
