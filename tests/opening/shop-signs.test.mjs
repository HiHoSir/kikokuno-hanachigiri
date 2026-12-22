import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {LAKE_PLOTS} from '../../game/lakeside.mjs';

test('shop signs mark tea, lodging and armory, but not the private home or mill',()=>{
 const scene=new T.Scene();
 Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:true});
 const stage=buildLakeside(scene,false,true,false);
 const signs=scene.getObjectByName('shop-signs');
 assert.ok(signs?.isMesh,'expected physical signs in the shop preview');
 assert.deepEqual(signs.userData.shopSigns.map(({kind,label})=>[kind,label]),[['tea','茶店'],['inn','宿'],['gear','兵具']]);
 assert.ok(signs.geometry.attributes.position.count<2100);
 signs.updateMatrixWorld();
 for(const {kind,x,y,z,w,h} of signs.userData.shopSigns){
  const plot=LAKE_PLOTS.find(p=>p.id===kind);
  assert.ok(Math.abs(x-plot.x)<=.1);
  assert.ok(z>plot.door.front&&z<plot.door.z);
  assert.ok(w>.75&&h>.35);
  assert.ok(y-h/2>stage.height(plot.door.x,plot.door.z)+plot.h);
  const hit=new T.Raycaster(new T.Vector3(x,y,z+1),new T.Vector3(0,0,-1)).intersectObject(signs,false)[0];
  assert.ok(hit&&hit.point.z>=z-.01);
 }
 const normal=new T.Scene();
 const baseline=buildLakeside(normal,false,true,false);
 assert.equal(normal.getObjectByName('shop-signs'),undefined);
 for(const {door} of LAKE_PLOTS)assert.equal(stage.obstacles.blocks(door.x,door.z+.4,door.x,door.z),baseline.obstacles.blocks(door.x,door.z+.4,door.x,door.z));
});
