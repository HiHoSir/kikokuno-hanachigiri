import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakesidePose} from '../../game/lakeside-view.mjs';
import {VILLAGER,lakeAction,stepLake} from '../../game/lakeside.mjs';
import {LOCAL_START} from '../../game/overland.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';
import {decodeElder} from '../../game/valley-cast.mjs';

test('the lakeside villager stays visible on the village lane after entering at the bridge',async()=>{
 const model=await readFile(new URL('../../game/assets/valley-elder-m-astra.bin',import.meta.url));
 const farmer=decodeElder(Uint8Array.from(model).buffer);
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildLakeside(scene,soft,true,true,{farmer});
  scene.updateMatrixWorld(true);
  const occluders=scene.children.filter(o=>o.userData.surface||['lakeside-structures','lakeside-grove','shore-rocks'].includes(o.name));
  const approach={x:-1.01,z:-27.3},nearVillager={x:-1.01,z:-28.65};
  for(const aspect of [.46,.72,2.17]){
   const fov=aspect<1?Math.min(66,53+(1-aspect)*17):52;
   for(const position of [LOCAL_START,approach,nearVillager]){
    const pose=lakesidePose(position,stage.height,aspect,fov);
    const cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
    cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
    applyWalkingLens(cam,portraitCenterShift(cam,pose,position,stage.height(position.x,position.z)+.7,true));
    const y=stage.height(VILLAGER.x,VILLAGER.z);
    for(const offset of [.10,.8,1.53]){
     const point=new T.Vector3(VILLAGER.x,y+offset,VILLAGER.z),pixel=point.clone().project(cam);
     assert.ok(Math.abs(pixel.x)<.9&&Math.abs(pixel.y)<(position===LOCAL_START?.86:.7)&&Math.abs(pixel.z)<1,`villager is cropped: ${aspect} ${position.z} ${pixel.toArray()}`);
     const delta=point.sub(cam.position);
     const ray=new T.Raycaster(cam.position,delta.clone().normalize(),.09,delta.length()-.04);
     assert.equal(ray.intersectObjects(occluders,true).length,0,`villager is hidden at ${aspect}, entrance path ${position.z}`);
    }
   }
  }
  assert.equal(lakeAction(LOCAL_START),undefined);
  const p={...approach};
  assert.equal(lakeAction(p),undefined);
  assert.ok(stepLake(p,0,-1,1.35,stage.obstacles)>1.3);
  assert.equal(lakeAction(p)?.id,'hamlet');
  assert.ok(stepLake(p,0,-1,2,stage.obstacles)>1.95,'villager cannot block the lane');
  assert.equal(stage.obstacles.blocks(VILLAGER.x+1,VILLAGER.z,VILLAGER.x,VILLAGER.z),true,'villager has a collider');
 }
});
