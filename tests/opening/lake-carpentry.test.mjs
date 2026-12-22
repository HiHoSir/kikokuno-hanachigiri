import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {LAKE_PLOTS,MILL_HOUSE} from '../../game/lakeside.mjs';

function build(preview) {
 const scene=new T.Scene();
 Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:preview});
 return {scene,stage:buildLakeside(scene,false,true,false)};
}

test('Lake carpentry is opt-in, batched, and gives each original doorway a physical recess',()=>{
 const normal=build(false), preview=build(true);
 const key='lakeside-carpentry';
 assert.equal(normal.scene.getObjectByName(key),undefined);
 const art=preview.scene.getObjectByName(key);
 assert.ok(art?.isMesh,'expected one shared architecture mesh');
 assert.ok(art.geometry.attributes.position.count/3<12000);
 art.updateMatrixWorld();
 for(const {id,x,z,w,d} of [...LAKE_PLOTS,MILL_HOUSE]){
  const entry=x+w*.2,F=z+d*.5;
  const h=(x,z)=>preview.stage.height(x,z);
  const threshold=id?h(entry,F+.14)+.08:Math.max(h(x,z)+.13,...[-1,1].flatMap(u=>[-1,1].map(v=>h(x+u*w*.52,z+v*d*.52)+.03)));
  const ray=new T.Raycaster(new T.Vector3(entry,threshold+.80,F+.7),new T.Vector3(0,0,-1),0,1.5);
  const hit=ray.intersectObject(art,false)[0];
  assert.ok(hit&&hit.point.z<F-.15&&hit.point.z>F-.42,JSON.stringify({id,F,threshold,hit:hit?.point.toArray()}));
 }
});

test('Lake carpentry keeps heights, foundations, passages and collision identical',()=>{
 const normal=build(false).stage,preview=build(true).stage;
 assert.equal(preview.obstacles.size,normal.obstacles.size);
 for(let x=-10;x<4;x+=.33)for(let z=-40;z < -8;z+=.41){
  assert.equal(preview.height(x,z),normal.height(x,z));
  assert.equal(preview.obstacles.blocks(x,z,x+.21,z-.23),normal.obstacles.blocks(x,z,x+.21,z-.23));
 }
});
