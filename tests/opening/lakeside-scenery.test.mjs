import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakesidePose,lakesideSceneryPose} from '../../game/lakeside-view.mjs';
import {floorAt,grid,BRIDGES,VILLAGER,LOCAL_START,LAKE_PLOTS} from '../../game/lakeside.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';
const height=(x,z)=>floorAt(x,z,grid(false));
const lens=a=>a<1?Math.min(66,53+(1-a)*17):52;
function project(hero,aspect){
 const pose=lakesideSceneryPose(hero,height,aspect,lens(aspect)),cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
 cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
 applyWalkingLens(cam,portraitCenterShift(cam,pose,hero,height(hero.x,hero.z)+.7,true));
 return {pose,cam};
}
test('a lower walking view can show the bridge and the character without changing the control bearing',()=>{
 for(const a of [.46,.68,1,2.16]){
  const {pose,cam}=project(LOCAL_START,a);
  const y0=lakesidePose(LOCAL_START,height,a,lens(a)).eye[1];
  assert.ok(pose.eye[1]<y0-.43);
  const [x0,,z0]=pose.eye,[x1,,z1]=pose.focus;
  assert.ok(Math.abs(Math.atan2(x1-x0,z0-z1)-.43)<1e-8);
  for(const [x,y,z] of [
   [LOCAL_START.x,height(LOCAL_START.x,LOCAL_START.z)+.79,LOCAL_START.z],
   [BRIDGES[0].x,BRIDGES[0].h,BRIDGES[0].z+BRIDGES[0].length*.35]
  ]){
   const p=new T.Vector3(x,y,z).project(cam);
   assert.ok(Math.abs(p.x)<.92&&Math.abs(p.y)<.95,JSON.stringify({a,p:p.toArray()}));
  }
 }
});
test('portrait and landscape keep the approaching villager and the fishing-house doorway inside the shot',()=>{
 for(const a of [.46,.68,1,2.16]){
  for(const [p,target] of [
   [{x:-1.01,z:-27.30},[VILLAGER.x,height(VILLAGER.x,VILLAGER.z)+.8,VILLAGER.z]],
   [{x:-1,z:-34},[LAKE_PLOTS[2].door.x,height(LAKE_PLOTS[2].door.x,LAKE_PLOTS[2].door.z)+.81,LAKE_PLOTS[2].door.front+.12]]
  ]){
   const {cam}=project(p,a),v=new T.Vector3(...target).project(cam);
   assert.ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.90,JSON.stringify({a,p,v:v.toArray()}));
  }
 }
});
test('lower arrival camera is not blocked by the gate or new foreground details',()=>{
 const scene=new T.Scene();scene.userData.natureScenery=true;
 const stage=buildLakeside(scene,false,true,false);
 const structures=scene.getObjectByName('lakeside-structures');
 for(const a of [.46,.68,1,2.16]){
  const {cam}=project(LOCAL_START,a);
  for(const dy of [.15,.8,1.55]){
   const p=new T.Vector3(LOCAL_START.x,stage.height(LOCAL_START.x,LOCAL_START.z)+dy,LOCAL_START.z), d=p.clone().sub(cam.position);
   assert.equal(new T.Raycaster(cam.position,d.clone().normalize(),.08,d.length()-.025).intersectObject(structures).length,0,'gate at '+a+', '+dy);
  }
 }
});

test('the profile changes smoothly through the village and house detail leaves door approaches untouched',()=>{
 const scene=new T.Scene();scene.userData.natureScenery=true;
 const stage=buildLakeside(scene,true,true,false),reference=buildLakeside(new T.Scene(),true,true,false);
 assert.equal(stage.obstacles.size,reference.obstacles.size);
 const south=scene.getObjectByName('lakeside-structures');
 for(const aspect of [.46,2.16]){
  let previous=null;
  for(let z=-35;z<-9;z+=.12){
   const p=lakesideSceneryPose({x:-1.25,z},stage.height,aspect,lens(aspect));
   if(previous)assert.ok(Math.hypot(...p.eye.map((n,i)=>n-previous.eye[i]))<.35);
   previous=p;
  }
  const p={x:-1,z:-34},plot=LAKE_PLOTS[2],{cam}=project(p,aspect);
  const door=new T.Vector3(plot.door.x,stage.height(plot.door.x,plot.door.z)+.81,plot.door.front+.13);
  const d=door.clone().sub(cam.position);
  assert.equal(new T.Raycaster(cam.position,d.clone().normalize(),.09,d.length()-.055).intersectObject(south).length,0);
 }
});
