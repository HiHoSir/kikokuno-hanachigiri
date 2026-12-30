import test from 'node:test';
import assert from 'node:assert/strict';
import * as walk from '../../game/walking-camera.mjs';
import {lakesidePose} from '../../game/lakeside-view.mjs';
import {initialYaw,relativeMotion} from '../../game/view.mjs';
import * as E from '../../game/earth-journey.mjs';
import * as T from '../../game/assets/three.mjs';
import fs from 'node:fs';
const lens=a=>a<1?Math.min(66,53+(1-a)*17):52;
const eq=(a,b)=>a.forEach((n,i)=>assert(Math.abs(n-b[i])<1e-10,`${n} != ${b[i]}`));
test('the normal local map camera is the existing approved village camera on flat ground',()=>{
 for(const a of [.46,.57,1,2.16]){
  const p={x:0,z:-15},h=()=>3,old=lakesidePose(p,h,a,lens(a)),common=walk.localExplorationPose(p,h,a,lens(a));
  eq(common.eye,old.eye);eq(common.focus,old.focus);assert.equal(common.fov,old.fov);
 }
});
test('local exploration uses one relative frame and orientation at every location, including the mine and village',()=>{
 for(const a of [.46,.75,2.16]){
  const h=(x,z)=>.3+x*.01-z*.02,p={x:0,z:12},base=walk.localExplorationPose(p,h,a,lens(a));
  const relative=(p,pose)=>[...pose.eye.map((n,i)=>n-[p.x,h(p.x,p.z),p.z][i]),...pose.focus.map((n,i)=>n-[p.x,h(p.x,p.z),p.z][i]),pose.fov];
  for(const p of [E.EARTH_START,E.CLAY_START,E.GUARDIAN_LOOK,E.EAST_START,{x:3.5,z:-23}]){
   const pose=walk.localExplorationPose(p,h,a,lens(a));eq(relative(p,pose),relative({x:0,z:12},base));
   const forward=relativeMotion(0,-1,initialYaw),look=pose.focus.map((v,i)=>v-pose.eye[i]);
   assert(Math.hypot(look[0]/Math.hypot(look[0],look[2])-forward[0],look[2]/Math.hypot(look[0],look[2])-forward[1])<1e-10);
  }
 }
});
test('new earth maps use the shared production camera, not a map-local rig',()=>{
 const app=fs.readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(app,/if\(isEarthZone\(zone\)\|\|zone==='bridge-village'\|\|zone==='east-port'\|\|zone==='woodwork-village'\|\|forestLocalZone\(zone\)\)pose=localExplorationPose\(hero,stage\.height,cam\.aspect,playLens\(\)\)/);
 assert(!('earthPose' in E));assert(!('EARTH_YAW' in E));
});
test('buildings obstructing the fixed shared camera fade, then regain opacity without changing the rig',async()=>{
 const {buildEarthScene}=await import('../../game/earth-scene.mjs');
 const scene=new T.Scene(),stage=buildEarthScene(scene,'earth',true),p={x:-4.75,z:3.8},cam=new T.PerspectiveCamera();
 cam.position.fromArray(walk.localExplorationPose(p,stage.height,.46).eye);
 const house=scene.getObjectByName('earth-building-inn');
 assert(house);
 for(let i=0;i<12;i++)stage.update(i/10,false,cam,p);
 assert(house.material.opacity<.65);
 const clear={...E.EARTH_START};cam.position.fromArray(walk.localExplorationPose(clear,stage.height,.46).eye);
 for(let i=12;i<28;i++)stage.update(i/10,false,cam,clear);
 assert.equal(house.material.opacity,1);
});

