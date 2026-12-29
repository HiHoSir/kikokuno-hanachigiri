import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {BROOK_FORD,FIELD_SPAWN,fieldBrook,fieldBrookSurface,fieldGround,fieldGrid,fieldTerrain,fieldWalkable,stepField} from '../../game/northeast-field.mjs';
import {SUSPEND_KEY,loadSuspend} from '../../game/suspend.mjs';
import {returnFromLake} from '../../game/lakeside.mjs';
import {regionalSlope} from '../../game/regional-bedrock.mjs';

test('the steep shoulder of the mountain pass cannot be climbed through the road paint exception',()=>{
 const shoulder={x:18.99,z:-8.37};
 assert.ok(regionalSlope('field',fieldTerrain,shoulder.x,shoulder.z).slope>1.6);
 assert.ok(fieldTerrain(shoulder.x,shoulder.z).road<1.05);
 assert.equal(fieldWalkable(shoulder.x,shoulder.z),false);
 // A sharp edge in a single rendered triangle can be masked even by the
 // broad geological slope sample, at the very base of the pass shoulder.
 const edge={x:17.3,z:-9.325};
 assert.ok(regionalSlope('field',fieldTerrain,edge.x,edge.z).slope<1);
 assert.equal(fieldWalkable(edge.x,edge.z),false);
 for(const soft of [true,false]){
  const stage=buildNorthEastField(new T.Scene(),soft,true),hero={...returnFromLake};
  const walked=stepField(hero,1,0,1.35,stage.obstacles);
  assert.ok(walked>.1&&walked<1.2,JSON.stringify({soft,walked,hero}));
 }
});

test('the wider visible brook bank is not walkable where the actual mesh is deep under water',()=>{
 const p={x:-8.95,z:-12.5};
 const brook=fieldBrook(p.x,p.z);
 assert.equal(brook.wet,false,'old nominal footprint did not cover this shoulder');
 assert.ok(brook.distance<brook.width*1.6&&!brook.shallow);
 for(const soft of [true,false]){
  const cell=fieldGrid(soft),surface=fieldBrookSurface(p.x,p.z,cell);
  assert.ok(surface.present&&surface.depth>.20);
  assert.equal(surface.depth,brook.y-fieldGround(p.x,p.z,cell));
 }
 assert.equal(fieldWalkable(p.x,p.z),false);
});

test('opening, shallow ford and genuine off-road exploration remain traversable',()=>{
 assert.equal(fieldWalkable(FIELD_SPAWN.x,FIELD_SPAWN.z),true);
 assert.equal(fieldWalkable(BROOK_FORD.x,BROOK_FORD.z),true);
 for(const [x,z] of [[-15,9],[-15,10.5],[1,7],[10,5],[14,6]]){
  const p=fieldTerrain(x,z);
  assert.ok(Math.min(p.road,p.lookout)>1.05);
  assert.ok(fieldWalkable(x,z),JSON.stringify({x,z,p}));
 }
});

test('a suspended game on a newly blocked pass or water edge resumes on nearby safe terrain',()=>{
 const stages=[true,false].map(soft=>buildNorthEastField(new T.Scene(),soft,true));
 for(const [x,z] of [[18.99,-8.37],[-8.95,-12.5],[17.3,-9.325]]){
  assert.equal(fieldWalkable(x,z,.16,true,true),true,'previous terrain permits save');
  const record={x,z,zone:'field',face:[.6,-.8],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,combatVitals:{hp:21,mp:5},version:1};
  const slot=loadSuspend({getItem:key=>key===SUSPEND_KEY?JSON.stringify(record):null});
  assert.ok(slot&&fieldWalkable(slot.x,slot.z));
  assert.ok(Math.hypot(slot.x-x,slot.z-z)<1);
  assert.deepEqual(slot.combatVitals,record.combatVitals);
  for(const stage of stages)assert.equal(stage.obstacles.blocks(slot.x,slot.z,slot.x,slot.z),false);
 }
});
