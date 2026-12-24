import {walkingTransition} from '../../game/map-transitions.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {geography,overlandFloor,RETURN_FARM,lookOverland,OVERLAND_START,PASS_GATE,travelAt,walkOverland} from '../../game/overland.mjs';
import {FIELD_RETURN,FIELD_SPAWN,fieldTerrain,fieldInteraction,stepField} from '../../game/northeast-field.mjs';

test('the return to the foothills has a smaller farmhouse but no sign in the phone frame',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildOverland(scene,soft,true);
  assert.equal(scene.getObjectByName('foothill-return-sign'),undefined);
  assert.ok(RETURN_FARM.house.w<=1.40);
  const approach={x:7,z:12.7};
  for(const hero of [OVERLAND_START,approach])for(const aspect of [390/844,844/390]){
   const camera=new T.PerspectiveCamera(aspect<1?62:52,aspect,.09,160);
   const {eye,focus,fov}=lookOverland(hero,stage.height(hero.x,hero.z),aspect);
   camera.fov=fov??camera.fov;camera.updateProjectionMatrix();
   camera.position.set(...eye);camera.lookAt(...focus);camera.updateMatrixWorld();
   for(const name of ['mirror-valley-farmhouse']){
    const object=scene.getObjectByName(name);
    assert.ok(object,`${name} is missing`);
    const p=object.position.clone();p.y+=.61;
    const {x,y,z}=p.project(camera);
    assert.ok(Math.abs(x)<.92&&Math.abs(y)<.88&&z<1,`${name} is out of frame at ${aspect}: ${x}, ${y}`);
   }
  }
  const p={...OVERLAND_START},dx=PASS_GATE.x-p.x,dz=PASS_GATE.z-p.z,d=Math.hypot(dx,dz);
  assert.ok(walkOverland(p,dx/d,dz/d,d,stage.obstacles)>d-.015);
  assert.equal(travelAt('world',p,true)?.map,'field');
 }
});
test('the foothill valley trail has no sign and still reaches the valley',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildNorthEastField(scene,soft,true);
  assert.equal(scene.getObjectByName('mirror-valley-return-sign'),undefined);
  assert.equal(fieldInteraction(FIELD_RETURN),undefined);
  const p={...FIELD_SPAWN},dx=FIELD_RETURN.x-p.x,dz=FIELD_RETURN.z-p.z,d=Math.hypot(dx,dz);
  assert.ok(stepField(p,dx/d,dz/d,d+.15,stage.obstacles)>d-.015);
  assert.equal(walkingTransition('field',FIELD_SPAWN,p)?.map,'valley');
 }
});

test('the return road cuts between the two foothill slopes rather than ending on open ground',()=>{
 const gate=geography(PASS_GATE.x,PASS_GATE.z);
 for(const [x,z] of [[4.8,17.4],[14.65,16.4]]){
  const shoulder=geography(x,z);
  assert.ok(shoulder.y>gate.y+2.2,'each shoulder rises above the pass floor');
 }
 for(const [x,z] of [[8,16.35],[8.65,17.55]]){
  const road=geography(x,z);
  assert.ok(road.road<.75&&road.y<gate.y+.85,'the existing pathway stays in the low saddle');
 }
});

test('the house and terraced rice beds sit on real, ascending terrain benches',()=>{
 for(const cell of [.66,.89])for(const b of [RETURN_FARM.house,...RETURN_FARM.paddies]){
  const ground=[-1,0,1].flatMap(a=>[-1,0,1].map(c=>overlandFloor(b.x+a*b.w*.37,b.z+c*b.d*.32,cell)));
  for(const height of ground)assert.ok(Math.abs(height-b.y)<.38,`bench at ${b.x},${b.z} is not leveled`);
 }
 for(let i=1;i<RETURN_FARM.paddies.length;i++)
  assert.ok(RETURN_FARM.paddies[i].y-RETURN_FARM.paddies[i-1].y>=.40);
});

test('both sides of the crossing visibly rise into a narrow rock cut at the true transition',()=>{
 const cases=[
  ['world',PASS_GATE,OVERLAND_START,geography,buildOverland,walkOverland,'field'],
  ['field',{x:18.7,z:-9.91},{x:17.64,z:-8.37},fieldTerrain,buildNorthEastField,stepField,'world'],
 ];
 for(const [zone,gate,start,terrain,build,walk,dest] of cases){
  const d=Math.hypot(gate.x-start.x,gate.z-start.z),dx=(gate.x-start.x)/d,dz=(gate.z-start.z)/d;
  const floor=terrain(gate.x,gate.z).y;
  for(const side of [-1,1]){
   const x=gate.x+dz*side*1.95,z=gate.z-dx*side*1.95;
   assert.ok(terrain(x,z).y>=floor+1.0,`${zone} shoulder ${side} rises next to the crossing`);
   assert.equal(travelAt(zone,{x,z},true),undefined,'cannot transfer on a rock shoulder');
  }
  for(const soft of [true,false]){
   const scene=new T.Scene(),stage=build(scene,soft,true),p={...start};
   assert.ok(walk(p,dx,dz,d,stage.obstacles)>d-.015,`${zone} lane is unobstructed`);
   assert.equal(travelAt(zone,p,true)?.map,dest);
  }
 }
});
