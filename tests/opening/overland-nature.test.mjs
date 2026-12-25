import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Scene} from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {overlandWalkable,OVERLAND_START,walkOverland} from '../../game/overland.mjs';
import * as nature from '../../game/overland-nature.mjs';
import {ATLAS_START,ATLAS_VISTA,atlasWalkable} from '../../game/world-atlas-connections.mjs';
import {atlasAction,atlasNatureMarker} from '../../game/world-atlas-field.mjs';
const {NATURE_HINT,fieldNatureAction,fieldNatureMarker}=nature;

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

test('the overlook stone has a nearby cursor and a matching faced tap even without flowers',()=>{
 assert.equal(typeof fieldNatureMarker,'function','the stone must supply a discoverable marker');
 const near={x:NATURE_HINT.x+2,z:NATURE_HINT.z};
 assert.equal(fieldNatureMarker(near),true);
 assert.equal(fieldNatureAction(near,[-1,0])?.id,'wind-stone');
 assert.equal(fieldNatureAction(near,[1,0]),null);
 const far={x:NATURE_HINT.x+2.8,z:NATURE_HINT.z};
 assert.equal(fieldNatureMarker(far),false);
 assert.equal(fieldNatureAction(far,[-1,0]),null);
 assert.equal(fieldNatureMarker(OVERLAND_START),false);
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 // The shipped world now uses the approved atlas coordinates: retain every
 // behavioral check, including facing and the marker range.
 const atlasNear={x:ATLAS_VISTA.x+2,z:ATLAS_VISTA.z},atlasFar={x:ATLAS_VISTA.x+2.8,z:ATLAS_VISTA.z};
 assert.ok(atlasWalkable(ATLAS_VISTA.x,ATLAS_VISTA.z));
 assert.equal(atlasNatureMarker(atlasNear),true);
 assert.equal(atlasAction(atlasNear,[-1,0],false)?.id,'wind-stone');
 assert.equal(atlasAction(atlasNear,[1,0],false),null);
 assert.equal(atlasNatureMarker(atlasFar),false);
 assert.equal(atlasAction(atlasFar,[-1,0],false),null);
 assert.equal(atlasNatureMarker(ATLAS_START),false);
 assert.match(app,/\['wind-stone',ATLAS_VISTA.x,0,ATLAS_VISTA.z,'wind-stone'\]/);
 assert.match(app,/atlasNatureMarker\(hero\).*'wind-stone'/);
 assert.match(app,/atlasAction\(hero,face,lakeCrossed\)/);
});

