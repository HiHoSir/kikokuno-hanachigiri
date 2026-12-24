import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {overlandWalkable,OVERLAND_START,walkOverland} from '../../game/overland.mjs';
import {NATURE_HINT,fieldNatureAction} from '../../game/overland-nature.mjs';

test('only the wind clue can be examined and only in its near circle',()=>{
 assert.equal(fieldNatureAction(OVERLAND_START),null);
 assert.equal(fieldNatureAction({x:NATURE_HINT.x-2,z:NATURE_HINT.z}),null);
 assert.equal(fieldNatureAction({...NATURE_HINT}).id,'wind-stone');
 assert.ok(overlandWalkable(NATURE_HINT.x,NATURE_HINT.z));
});
test('plant geometry is only visible near the hero, and detailed motion belongs to one inspectable spot',()=>{
 for(const soft of [true,false]){
  const scene=new Scene(), stage=buildOverland(scene,soft,true,true,true), group=scene.getObjectByName('overland-nature');
  const draw=()=>group.children.filter(o=>o.visible);
  stage.update(1,false,null,{x:100,z:100});
  assert.equal(draw().length,0);
  stage.update(1,false,null,OVERLAND_START);
  assert.ok(draw().length>0);
  assert.ok(draw().every(o=>!o.userData.clue && !o.material.transparent));
  const [plant]=draw(),pos=plant.geometry.getAttribute('position');
  const before=Array.from(pos.array);
  stage.update(1.17,false,null,OVERLAND_START);
  assert.deepEqual(Array.from(pos.array),before,'ordinary flowers are static');
  stage.update(1.17,false,null,NATURE_HINT);
  assert.deepEqual(draw().filter(o=>o.userData.clue).map(o=>o.name).sort(),['clue-petals','wind-stone-flowers']);
  assert.ok(draw().reduce((n,o)=>n+o.geometry.getAttribute('position').count/3,0)<=800);
  const petal=group.getObjectByName('clue-petals').geometry.getAttribute('position');
  const p0=Array.from(petal.array);
  stage.update(1.37,false,null,NATURE_HINT);
  assert.notDeepEqual(Array.from(petal.array),p0);
  stage.update(0,false,null,NATURE_HINT);
  assert.equal(group.getObjectByName('clue-petals').visible,false);
  let p={x:-8.1,z:3.12};
  assert.ok(walkOverland(p,-1,0,1.55,stage.obstacles)>1.4 && fieldNatureAction(p));
  stage.update(1.37,false,null,{x:100,z:100});
  assert.equal(draw().length,0);
 }
});
test('default field leaves the same stone and water, without proximity flower geometry',()=>{
 const scene=new Scene(), stage=buildOverland(scene,false,true);
 stage.update(2,false,null,NATURE_HINT);
 assert.equal(scene.getObjectByName('overland-nature').children.length,0);
 assert.ok(scene.getObjectByName('wind-stone').visible);
 assert.ok(fieldNatureAction(NATURE_HINT));
});
