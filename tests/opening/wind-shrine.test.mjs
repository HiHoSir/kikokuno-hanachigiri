import test from 'node:test';
import assert from 'node:assert/strict';
import {EAST_PORT} from '../../game/east-port-layout.mjs';
import {eastPortFloor as windFloor,eastPortLocalTerrain as windTerrain,eastPortWalkable,walkEastPort,WIND_SHRINE} from '../../game/wind-field-model.mjs';
test('wind shrine has a clearly walkable frontage from the village street, not a hidden gap',()=>{
 for(const x of [222.75,223.35,224.05])for(let z=44.9;z<=53.5;z+=.15){
  assert.ok(eastPortWalkable(x,z,.23),`approach blocked at ${x},${z.toFixed(2)}`);
 }
 const p={x:223.35,z:53.5},start={...p};const distance=53.5-43.5;
 assert.ok(walkEastPort(p,0,-1,distance)>=distance-.02);
 assert.ok(Math.hypot(p.x-223.35,p.z-43.5)<.03);
 assert.ok(walkEastPort(p,0,1,distance)>=distance-.02);
 assert.ok(Math.hypot(p.x-start.x,p.z-start.z)<.03);
});
test('shrine grounds are level, solid land and steps match the actual floor',()=>{
 assert.ok(Math.abs(WIND_SHRINE.z-43.45)<.2);
 for(const x of [222,223,224,225])for(const z of [40.5,41,42,43,44]){
  assert.ok(windTerrain(x,z).kind==='land');
  assert.ok(Math.abs(windFloor({x,z})-2.40)<.12,`${x},${z} terrace`);
 }
 let previous=windFloor({x:223.35,z:46.2});
 for(let z=46.1;z>=43.35;z-=.1){
  const y=windFloor({x:223.35,z});
  assert.ok(Math.abs(y-previous)<.27,`too high a step ${z}`);
  previous=y;
 }
});
import * as T from '../../game/assets/three.mjs';
import {EAST_PORT_SHRINE as S,EAST_PORT_SHRINE_STEPS as steps} from '../../game/east-port-layout.mjs';
import {eastPortGroundFloor as windGroundFloor} from '../../game/wind-field-model.mjs';
import {mountEastPortShrine} from '../../game/east-port-shrine-scene.mjs';
test('dedicated shrine geometry has solid terrace and each real stone tread agrees with the actor floor',()=>{
 const scene=new T.Scene(),stage=mountEastPortShrine(scene,{ground:windGroundFloor});scene.updateMatrixWorld(true);
 assert.equal(stage.shrine.name,'wind-shrine-dedicated-carpentry');
 assert.equal(stage.chimes.length,2);
 const ray=new T.Raycaster();
 for(const q of steps){
  const p={x:q.x-.235,z:(q.z0+q.z1)/2};
  ray.set(new T.Vector3(p.x,10,p.z),new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(stage.terrace,false)[0];
  assert.ok(hit);
  assert.ok(Math.abs(hit.point.y-windFloor(p))<.045,`${p.z} actual stair top`);
  assert.ok(windGroundFloor(p)<hit.point.y+.02);
 }
 const p={x:S.approach.x-.12,z:S.approach.z};
 ray.set(new T.Vector3(p.x,10,p.z),new T.Vector3(0,-1,0));
 assert.ok(Math.abs(ray.intersectObject(stage.terrace,false)[0].point.y-windFloor(p))<.05);
 const old=stage.chimes[0].rotation.z;stage.update(.85);assert.notEqual(old,stage.chimes[0].rotation.z);
 scene.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));});
});
