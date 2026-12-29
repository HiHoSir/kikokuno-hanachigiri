import test from 'node:test';
import assert from 'node:assert/strict';
import {safeExplorationPose,isExplorationEyeClear} from '../../game/exploration-camera-clearance.mjs';
import {localExplorationPose} from '../../game/walking-camera.mjs';

const ground=()=>0,hero={x:0,y:.78,z:0};
const view={eye:[0,3,6],focus:[0,.7,-4],fov:52};
test('safe nominal exploration view is returned untouched in both orientations',()=>{
 for(const aspect of [.46,2.17]){
  const p=localExplorationPose(hero,ground,aspect);
  assert.equal(safeExplorationPose(p,hero,ground),p);
 }
});
test('camera cannot remain in solid terrain or behind a rising bank',()=>{
 const bank=(x,z)=>z>3&&z<4?3.5:0;
 assert.equal(isExplorationEyeClear(view.eye,hero,bank),false);
 const corrected=safeExplorationPose(view,hero,bank);
 assert.ok(isExplorationEyeClear(corrected.eye,hero,bank));
 assert.equal(corrected.fov,view.fov);
 assert.equal(corrected.eye[0],0);
 assert.ok(corrected.eye[1]<5,'prefer distance reduction to excessive elevation');
 const mound=(x,z)=>z>5?3.4:0;
 assert.ok(isExplorationEyeClear(safeExplorationPose(view,hero,mound).eye,hero,mound));
});
test('camera stays outside actual building bounds but does not treat a roof in the sightline as terrain',()=>{
 const box=(min,max)=>({min,max});
 const volume=box({x:-1,y:0,z:5},{x:1,y:4,z:7});
 assert.equal(isExplorationEyeClear(view.eye,hero,ground,[volume]),false);
 const safe=safeExplorationPose(view,hero,ground,[volume]);
 assert.ok(isExplorationEyeClear(safe.eye,hero,ground,[volume]));
 const roof=box({x:-1,y:0,z:2},{x:1,y:4,z:3});
 assert.equal(safeExplorationPose(view,hero,ground,[roof]),view,'a roof between view and hero should fade, not change a safe camera');
});

test('real rear walkways preserve safe camera and keep Hizuki on screen',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {build}=await import('../../game/scene.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {canWalk}=await import('../../game/world.mjs');
 const {walkable}=await import('../../game/lakeside.mjs');
 const {fixedPose}=await import('../../game/fixed-view.mjs');
 const {lakesidePose}=await import('../../game/lakeside-view.mjs');
 const {portraitCenterShift,applyWalkingLens,explorationLens}=await import('../../game/walking-camera.mjs');
 const valley=new T.Scene(),lake=new T.Scene();
 Object.assign(lake.userData,{lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true});
 const old=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
 let vs,ls;try{vs=build(valley,true,true,elders,false);ls=buildLakeside(lake,true,true,false);}finally{T.TextureLoader.prototype.load=old;}
 let checks=0;
 for(const [stage,poses,ok,nominal] of [
  [vs,Array.from({length:33},(_,i)=>({x:4+i*.24,z:-14})),(x,z)=>canWalk(x,z,.16,false),(p,h,a)=>fixedPose(p,a)],
  [ls,Array.from({length:25},(_,i)=>({x:-4.2+i*.12,z:-9.72})),(x,z)=>walkable(x,z,.16,false),(p,h,a)=>lakesidePose(p,h,a,explorationLens(a))]
 ]){
  for(const p of poses)if(ok(p.x,p.z)&&!stage.obstacles.blocks(p.x,p.z,p.x,p.z,.16)){
   for(const aspect of [.46,2.17]){
    const a={...p,y:stage.height(p.x,p.z)+.78},original=nominal(p,stage.height,aspect),pose=safeExplorationPose(original,a,stage.height,stage.cameraVolumes,original.fov??explorationLens(aspect));
    assert.ok(isExplorationEyeClear(pose.eye,a,stage.height,stage.cameraVolumes),JSON.stringify({p,aspect,eye:pose.eye}));
    const cam=new T.PerspectiveCamera(pose.fov??explorationLens(aspect),aspect,.09,160);cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);
    applyWalkingLens(cam,portraitCenterShift(cam,pose,p,a.y,true));cam.updateMatrixWorld(true);
    const ndc=new T.Vector3(p.x,a.y,p.z).project(cam);
    assert.ok(Math.abs(ndc.x)<.97&&Math.abs(ndc.y)<.97,JSON.stringify({p,aspect,ndc:ndc.toArray()}));
    checks++;
   }
  }
 }
 assert.ok(checks>=60,'must cover both rear walkways');
});
