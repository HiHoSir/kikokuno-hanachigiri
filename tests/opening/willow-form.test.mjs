import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makeWillowForms,willowAnatomy} from '../../game/willow-form.mjs';
import {LAKESIDE_WILLOWS,buildLakeside} from '../../game/lakeside-scene.mjs';
import {terrain,walkable,LOCAL_START} from '../../game/lakeside.mjs';
import {lakesideSceneryPose} from '../../game/lakeside-view.mjs';
import {applyWalkingLens,portraitCenterShift} from '../../game/walking-camera.mjs';

const tree={...LAKESIDE_WILLOWS[0],y:.65,sy:3.74};
test('a single anchored trunk forks low and the canopy has a fixed, lakeward bias',()=>{
 const rig=willowAnatomy(tree),dir=new T.Vector2(...tree.lean).normalize();
 const root=rig.trunk[0],fork=rig.trunk[2],tip=rig.trunk.at(-1);
 assert.deepEqual(root.slice(0,3),[tree.x,tree.y,tree.z]);
 assert.ok(fork[1]-tree.y<tree.sy*.45);
 assert.deepEqual(rig.branching[0][0].slice(0,3),fork.slice(0,3));
 const shift=new T.Vector2(tip[0]-root[0],tip[2]-root[2]);
 assert.ok(shift.dot(dir)>tree.sy*.24);
 const biases=rig.fronds.map(f=>new T.Vector2(f.anchor[0]-root[0],f.anchor[2]-root[2]).dot(dir));
 assert.ok(biases.reduce((n,k)=>n+k,0)/biases.length>tree.sy*.18);
 assert.ok(rig.fronds.some(f=>f.anchor[1]-f.length<tree.y+tree.sy*.19));
});
test('leaf-only cards use real branch positions, not a crossed whole-tree picture',()=>{
 const leafMap=new T.Texture();
 const group=makeWillowForms([tree],{willowLeaves:leafMap});
 const trunk=group.getObjectByName('willow-solid-wood'),leaves=group.getObjectByName('willow-leaf-sprays');
 assert.ok(trunk.geometry.getAttribute('position').count>150);
 assert.equal(trunk.material.map,null);
 assert.equal(leaves.material.map,leafMap);
 assert.ok(leaves.material.depthWrite&&leaves.material.alphaTest>0);
 assert.equal(group.children.length,2);
 assert.equal(leaves.geometry.getAttribute('position').count,willowAnatomy(tree).fronds.length*12);
 const woodOnly=makeWillowForms([tree],{});
 assert.equal(woodOnly,null);
});

test('featured trees keep the same impassable roots and preserve the bridge passage',()=>{
 const ref=buildLakeside(new T.Scene(),false,true,true);
 const scene=new T.Scene();scene.userData.natureScenery=true;
 scene.userData.natureCards=Object.fromEntries(['cedar','maple','broad','pine','willow','willowLeaves'].map(k=>[k,new T.Texture()]));
 const stage=buildLakeside(scene,false,true,true);
 assert.equal(ref.obstacles.size,stage.obstacles.size);
 const box=new T.Box3().setFromObject(scene.getObjectByName('lakeside-willows'));
 for(const w of LAKESIDE_WILLOWS){
  const t=terrain(w.x,w.z);
  assert.equal(walkable(w.x,w.z,.1),false);
  assert.ok(Math.min(t.edge,t.stream-t.width)<.30);
 }
 assert.ok(box.min.x>-4.03,'no branch reaches the bridge travel line');
 for(const aspect of [.46,.65,2.17]){
  const pose=lakesideSceneryPose(LOCAL_START,stage.height,aspect,60),cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
  cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
  applyWalkingLens(cam,portraitCenterShift(cam,pose,LOCAL_START,stage.height(LOCAL_START.x,LOCAL_START.z)+.7,true));
  const w=scene.getObjectByName('lakeside-willows').userData.natureCanopies[0];
  const p=new T.Vector3(w.x,w.y+w.sy*.46,w.z).project(cam);
  assert.ok(Math.abs(p.x)<.90&&Math.abs(p.y)<.93&&Math.abs(p.z)<1);
  scene.updateMatrixWorld(true);
  const wheel=scene.getObjectByName('mill-wheel').position;
  for(const dy of [-.43,0,.43]){
   const target=wheel.clone().add(new T.Vector3(0,dy,0)),path=target.clone().sub(cam.position);
   const ray=new T.Raycaster(cam.position,path.clone().normalize(),.08,path.length()-.05);
   assert.deepEqual(ray.intersectObject(scene.getObjectByName('lakeside-willows'),true),[],
    'The new willow does not cover the waterwheel at aspect '+aspect);
  }
 }
});

test('both the willow wood and leaf sprays use whole-tree foreground transparency',()=>{
 const group=makeWillowForms([tree],{willowLeaves:new T.Texture()});
 for(const o of group.children){
  assert.equal(typeof o.userData.updateOccludingCanopy,'function',o.name);
  assert.equal(o.geometry.attributes.treeAnchor.count,o.geometry.attributes.position.count);
 }
});
