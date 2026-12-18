import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {geography,overlandFloor,RETURN_FARM,lookOverland,OVERLAND_START,PASS_GATE,travelAt,walkOverland} from '../../game/overland.mjs';
import {FIELD_RETURN,FIELD_SPAWN,fieldInteraction,stepField} from '../../game/northeast-field.mjs';

test('the return to the foothills has a farmhouse landmark and sign in the phone frame',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildOverland(scene,soft,true);
  const approach={x:7,z:12.7};
  for(const hero of [OVERLAND_START,approach])for(const aspect of [390/844,844/390]){
   const camera=new T.PerspectiveCamera(aspect<1?62:52,aspect,.09,160);
   const {eye,focus}=lookOverland(hero,stage.height(hero.x,hero.z),aspect);
   camera.position.set(...eye);camera.lookAt(...focus);camera.updateMatrixWorld();
   for(const name of ['mirror-valley-farmhouse','foothill-return-sign']){
    const object=scene.getObjectByName(name);
    assert.ok(object,`${name} is missing`);
    const p=object.position.clone();p.y+=name.endsWith('sign')?1.4:1.15;
    const {x,y,z}=p.project(camera);
    assert.ok(Math.abs(x)<.92&&Math.abs(y)<.88&&z<1,`${name} is out of frame at ${aspect}: ${x}, ${y}`);
   }
  }
  const p={...OVERLAND_START},dx=PASS_GATE.x-p.x,dz=PASS_GATE.z-p.z,d=Math.hypot(dx,dz);
  assert.ok(walkOverland(p,dx/d,dz/d,d,stage.obstacles)>d-.015);
  assert.equal(travelAt('world',p,true)?.map,'field');
 }
});
test('the foothill valley trail is marked without obstructing entry to the valley',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildNorthEastField(scene,soft,true);
  assert.ok(scene.getObjectByName('mirror-valley-return-sign'),'missing valley trail sign');
  assert.match(fieldInteraction(FIELD_RETURN).label,/鏡の祠/);
  const p={...FIELD_SPAWN},dx=FIELD_RETURN.x-p.x,dz=FIELD_RETURN.z-p.z,d=Math.hypot(dx,dz);
  assert.ok(stepField(p,dx/d,dz/d,d,stage.obstacles)>d-.015);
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
