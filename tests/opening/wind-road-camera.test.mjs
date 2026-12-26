import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../game/walking-camera.mjs';
import {lookOverland,overlandBattleBasePose,OVERLAND_YAW} from '../../game/overland.mjs';
import {initialYaw,relativeMotion} from '../../game/view.mjs';
import {WIND_STOPS,toContinuousWorld,toWindAtlas,windFloor,WIND_BRIDGE} from '../../game/wind-field-model.mjs';
const height=(x,z)=>windFloor(toWindAtlas({x,z}));
const aspects=[393/852,852/393];
test('each approved roadside point uses exactly the shared village rig; ordinary field and battle remain exact',()=>{
 assert.equal(typeof C.roadsideExplorationFrame,'function');
 for(const aspect of aspects){
  for(const s of WIND_STOPS.filter(x=>x.id==='sea-overlook')){
   const p=toContinuousWorld(s.approach);
   const q=C.roadsideExplorationFrame(p,height,aspect,'world',false);
   assert.equal(q.weight,1,s.id);
   assert.deepEqual(q.pose,C.localExplorationPose(p,height,aspect));
   assert.equal(q.yaw,initialYaw);
   assert.deepEqual(C.roadsideExplorationFrame(p,height,aspect,'world',true).pose,overlandBattleBasePose(p,height(p.x,p.z),aspect));
  }
  // Bridge ends now explicitly blend into the approved horizon view; keep
  // the unchanged old field outside the authored bridge approach.
  for(const p of [{x:60,z:-10},toContinuousWorld({x:164,z:165}),toContinuousWorld({x:224,z:49})]){
   const q=C.roadsideExplorationFrame(p,height,aspect,'world',false);
   assert.equal(q.weight,0);assert.equal(q.yaw,OVERLAND_YAW);
   assert.deepEqual(q.pose,lookOverland(p,height(p.x,p.z),aspect));
  }
 }
});
test('approach and return are continuous, reversible, and use a single camera-based input direction',()=>{
 assert.equal(typeof C.roadsideExplorationFrame,'function');
 for(const aspect of aspects)for(const site of WIND_STOPS.filter(x=>x.id==='sea-overlook')){
  const p=toContinuousWorld(site.approach);let previous=null,sawMid=false;
  for(let d=12;d>=0;d-=.1){
   const q={x:p.x-d,z:p.z};const a=C.roadsideExplorationFrame(q,height,aspect,'world',false);
   if(a.weight>0&&a.weight<1)sawMid=true;
   if(previous){assert.ok(Math.abs(a.weight-previous.weight)<.1);assert.ok(Math.abs(a.yaw-previous.yaw)<.12);assert.ok(Math.abs(a.pose.fov-previous.pose.fov)<1.5);}
   assert.ok([...a.pose.eye,...a.pose.focus,a.pose.fov,a.yaw].every(Number.isFinite));
   assert.ok(Math.abs(a.yaw-C.roadsideInputYaw(q))<1e-9);
   assert.deepEqual(a,C.roadsideExplorationFrame(q,height,aspect,'world',false));
   const f=relativeMotion(0,-1,a.yaw),dx=a.pose.focus[0]-a.pose.eye[0],dz=a.pose.focus[2]-a.pose.eye[2],n=Math.hypot(dx,dz);
   assert.ok(Math.abs(f[0]-dx/n)<1e-9&&Math.abs(f[1]-dz/n)<1e-9);
   previous=a;
  }
  assert.ok(sawMid,site.id);
 }
});
test('actual roadside paths keep camera-to-hero upper body sightline above terrain while zooming',()=>{
 for(const s of WIND_STOPS.filter(x=>x.id==='sea-overlook'))for(const aspect of aspects){
  for(let j=1;j<s.path.length;j++)for(let i=0;i<=20;i++){
   const a=s.path[j-1],b=s.path[j],t=i/20,p=toContinuousWorld({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
   const q=C.roadsideExplorationFrame(p,height,aspect);if(q.weight<.04)continue;
   const [ex,ey,ez]=q.pose.eye;
   for(let k=0;k<20;k++){
    const f=k/20,x=ex+(p.x-ex)*f,z=ez+(p.z-ez)*f,y=ey+(height(p.x,p.z)+.7-ey)*f;
    assert.ok(y>=height(x,z)-.001,JSON.stringify({id:s.id,aspect,p,f,w:q.weight}));
   }
  }
 }
});
