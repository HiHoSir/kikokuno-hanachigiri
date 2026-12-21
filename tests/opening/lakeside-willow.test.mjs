import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside,LAKESIDE_WILLOWS} from '../../game/lakeside-scene.mjs';
import {LOCAL_START,walkable,terrain} from '../../game/lakeside.mjs';
import {lakesideSceneryPose} from '../../game/lakeside-view.mjs';
import {applyWalkingLens,portraitCenterShift} from '../../game/walking-camera.mjs';
import {makeForestCards,treeCardLayout} from '../../game/tree-cards.mjs';

test('willow trees reserve width for hanging branches and use a cutout that keeps fine leaves',()=>{
 const tree={x:0,y:0,z:0,sx:4,sy:4,sz:4,kind:'willow',angle:0};
 const [a,b]=treeCardLayout(tree,'willow'), [x1,,z1,x2,,z2,,,]=a.positions;
 assert.ok(Math.hypot(x2-x1,z2-z1)>=3.25);
 assert.notEqual(a.flip,b.flip);
 const grove=makeForestCards([tree],{willow:new T.Texture()},'test-grove');
 assert.ok(grove.children[0].material.alphaTest<.40&&grove.children[0].material.depthWrite);
});
test('the two foreground willows are on non-walkable riverbank, not new obstacles or a faraway hill',()=>{
 const reference=buildLakeside(new T.Scene(),false,true,true);
 const scene=new T.Scene();scene.userData.natureScenery=true;
 scene.userData.natureCards=Object.fromEntries(['cedar','maple','broad','pine','willow'].map(k=>[k,new T.Texture()]));
 const stage=buildLakeside(scene,false,true,true),group=scene.getObjectByName('lakeside-willows');
 assert.equal(reference.obstacles.size,stage.obstacles.size);
 assert.equal(group.userData.natureCanopies.length,2);
 for(const w of LAKESIDE_WILLOWS){
  const t=terrain(w.x,w.z);
  assert.equal(walkable(w.x,w.z,.1),false);
  assert.ok(Math.min(t.edge,t.stream-t.width)<.30);
 }
 for(const aspect of [.46,.65,2.17]){
  const pose=lakesideSceneryPose(LOCAL_START,stage.height,aspect,60),cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
  cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
  applyWalkingLens(cam,portraitCenterShift(cam,pose,LOCAL_START,stage.height(LOCAL_START.x,LOCAL_START.z)+.7,true));
  const w=group.userData.natureCanopies[0];
  for(const offset of [.2,w.sy*.91]){
   const p=new T.Vector3(w.x,w.y+offset,w.z).project(cam);
   assert.ok(Math.abs(p.x)<.90&&Math.abs(p.y)<.93&&Math.abs(p.z)<1,JSON.stringify({aspect,p:p.toArray()}));
  }
 }
});
