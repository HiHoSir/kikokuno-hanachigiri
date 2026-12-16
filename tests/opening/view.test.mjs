import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameraPose,relativeMotion,compassDir,initialYaw} from '../../game/view.mjs';
import {route,terrain,spawn} from '../../game/world.mjs';
test('shoulder view stays behind and above the player with room in front',()=>{
 for(const yaw of [initialYaw,0,Math.PI/2,Math.PI,Math.PI*1.5])for(const [x,z] of route){
  const p={x,z},g=terrain(x,z).y,{eye,focus}=cameraPose(p,yaw,1.8);
  const f=relativeMotion(0,-1,yaw);
  assert.ok((eye[0]-x)*f[0]+(eye[2]-z)*f[1]<-.7);
  assert.ok((focus[0]-x)*f[0]+(focus[2]-z)*f[1]>2.4);
  assert.ok(eye[1]>g+1.9);
  assert.ok(eye[1]>terrain(eye[0],eye[2]).y+.55);
 }
});
test('screen-forward follows the view and no diagonal acceleration',()=>{
 const [x,z]=relativeMotion(0,-1,Math.PI/2);assert.ok(Math.abs(x-1)<1e-10&&Math.abs(z)<1e-10);
 const v=relativeMotion(1,-1,.64);assert.ok(Math.abs(Math.hypot(...v)-Math.SQRT2)<1e-9);
});
test('atlas presents the back when walking forward after rotating the camera',()=>{
 for(const yaw of [-2,-.1,0,.9,2.1,4]){
  const [x,z]=relativeMotion(0,-1,yaw);
  assert.equal(compassDir(x,z,yaw),4);
 }
 assert.equal(compassDir(0,1,0),0);
 assert.equal(compassDir(1,-1,0),3);
});
test('portrait shoulder camera keeps aspect compensation bounded',()=>{
 const a=cameraPose(spawn,0,.48),b=cameraPose(spawn,0,2.2);
 assert.ok(a.distance>b.distance&&a.distance<6.2);
 assert.ok(Math.abs(a.eye[0]-spawn.x)<Math.abs(b.eye[0]-spawn.x));
});
