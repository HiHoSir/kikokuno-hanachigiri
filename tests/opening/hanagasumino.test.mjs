import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Scene,Vector3} from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {NATURE_HINT} from '../../game/overland-nature.mjs';
import {FIELD_OVERLOOK} from '../../game/northeast-field.mjs';
import {hanagasuminoPoint,hanagasuminoPose,hanagasuminoShot,hanagasuminoView} from '../../game/hanagasumino.mjs';
test('the same island is west and south of both overlooks, away across water',()=>{
 for(const [area,from] of [['world',NATURE_HINT],['field',FIELD_OVERLOOK]]){
  const target=hanagasuminoPoint(area);
  assert.ok(target.x<from.x-350 && target.z>from.z+45);
  for(const aspect of [.55,1.8,2.3]){
   const pose=hanagasuminoPose(area,from,3,aspect);
   const cam=new PerspectiveCamera(pose.fov,aspect,.09,pose.far);
   cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
   const center=new Vector3(target.x,4,target.z).project(cam);
   assert.ok(Math.abs(center.x)<.04&&center.y>.04&&center.y<.50&&Math.abs(center.z)<1);
  }
 }
});
test('the island shot belongs to the named dialogue beat only',()=>{
 for(const area of ['field','world']){
  const pages=hanagasuminoShot(area);
  assert.equal(pages.length,2);
  assert.equal(hanagasuminoView(area,{pages,i:0}),false);
  assert.equal(hanagasuminoView(area,{pages,i:1}),true);
  assert.match(pages[1][1],/花霞野が見える/);
  assert.equal(hanagasuminoView(area,null),false);
 }
 assert.equal(hanagasuminoView('lake',{pages:hanagasuminoShot('world'),i:1}),false);
});
test('both stages carry the same actual 3D landmass, only enabled during the look',()=>{
 for(const [build,area] of [[buildOverland,'world'],[buildNorthEastField,'field']]){
  const scene=new Scene(), stage=build(scene,true,true);
  const island=scene.getObjectByName('hanagasumino-island');
  assert.ok(island.geometry.attributes.position.count>70);
  assert.ok(island.geometry.attributes.position.count<12000);
  assert.equal(island.parent.visible,false);
  const localSea=scene.getObjectByName('walking-sea');assert.equal(localSea.visible,true);
  stage.showHanagasumino(true);assert.equal(island.parent.visible,true);assert.equal(localSea.visible,false);
  const target=hanagasuminoPoint(area);
  assert.equal(island.position.x,target.x);assert.equal(island.position.z,target.z);
  stage.showHanagasumino(false);assert.equal(island.parent.visible,false);assert.equal(localSea.visible,true);
 }
});
