import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {floorAt,grid,RIDGE,BRIDGES,LAKE_PLOTS} from '../../game/lakeside.mjs';
import {LOCAL_START} from '../../game/overland.mjs';
import {lakesidePose} from '../../game/lakeside-view.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';

const height=(x,z)=>floorAt(x,z,grid(false));
const lens=aspect=>aspect<1?Math.min(66,53+(1-aspect)*17):52;
function project(aspect,p=LOCAL_START){
 const {eye,focus,fov}=lakesidePose(p,height,aspect,lens(aspect));
 const cam=new T.PerspectiveCamera(fov,aspect,.09,160);
 cam.position.fromArray(eye);cam.lookAt(...focus);cam.updateMatrixWorld();
 applyWalkingLens(cam,portraitCenterShift(cam,{eye,focus},p,height(p.x,p.z)+.7,true));
 return (x,y,z)=>new T.Vector3(x,y,z).project(cam);
}
for(const aspect of [402/874,.57,.75,1,874/402])test(`the village center frames roofs, lane and lake together at ${aspect.toFixed(2)}`,()=>{
 const inside={x:-1.01,z:-27.30},place=project(aspect,inside);
 for(const [label,point] of [
  ['main roof',[-3.82,height(-3.82,-32.2)+2.73,-32.2]],
  ['back roof',[-3.82,height(-3.82,-36.6)+2.62,-36.6]],
  ['village lane',[-1,height(-1,-33.5),-33.5]],
  ['open lake',[4.6,.29,-31]],
  ['hero',[inside.x,height(inside.x,inside.z)+.8,inside.z]],
 ]){
  const q=place(...point);
  assert.ok(Math.abs(q.x)<.96&&Math.abs(q.y)<.8&&Math.abs(q.z)<1,`${label} is cropped: ${q.toArray()}`);
 }
});
test('village framing opens gradually and does not change the ridge shot',()=>{
 for(const aspect of [.46,2.17]){
  const angle=aspect<.75?5.24:4.62;
  const ridge=lakesidePose(RIDGE,height,aspect,lens(aspect));
  assert.equal(ridge.fov,lens(aspect));
  assert.ok(Math.abs(ridge.eye[2]-(RIDGE.z+Math.cos(.43)*(angle+.94)+.31))<1e-8);
  for(let z=-27;z<=-19.5;z+=.1){
   const p=lakesidePose({x:-2,z},height,aspect,lens(aspect)),q=lakesidePose({x:-2,z:z+.1},height,aspect,lens(aspect));
   assert.ok(Math.hypot(...p.eye.map((v,i)=>v-q.eye[i]))<.4);
   assert.ok(Math.abs(p.fov-q.fov)<.5);
  }
 }
});

test('the entry camera sees the player over the wooden threshold',async()=>{
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 for(const soft of [true,false]){
  const world=new T.Scene(),stage=buildLakeside(world,soft,true,false);
  const structures=world.getObjectByName('lakeside-structures');
  for(const aspect of [.46,.75,1,2.17]){
   const {eye}=lakesidePose(LOCAL_START,stage.height,aspect,lens(aspect));
   const from=new T.Vector3(...eye);
   for(const x of [-.13,0,.13])for(const y of [.10,.8,1.6]){
    const to=new T.Vector3(LOCAL_START.x+x,stage.height(LOCAL_START.x,LOCAL_START.z)+y,LOCAL_START.z);
    const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),.09,to.distanceTo(from)-.03);
    assert.equal(ray.intersectObject(structures).length,0,`gate blocks arrival at ${aspect}, x ${x}, y ${y}`);
   }
  }
 }
});

test('the arrival composition shows both the hero and the bridge ahead',()=>{
 const b=BRIDGES[0],roadEnd=b.z+b.length*.39;
 for(const aspect of [.46,.57,.75,1,2.17]){
  const where=project(aspect);
  for(const [x,z,y] of [[LOCAL_START.x,LOCAL_START.z,height(LOCAL_START.x,LOCAL_START.z)+.8],[b.x,roadEnd,b.h]]){
   const q=where(x,y,z);
   assert.ok(Math.abs(q.x)<.90&&Math.abs(q.y)<.90&&Math.abs(q.z)<1,JSON.stringify({aspect,q:q.toArray()}));
  }
 }
});
