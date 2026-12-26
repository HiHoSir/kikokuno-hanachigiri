import test from 'node:test';
import assert from 'node:assert/strict';
import {walkingTransition,walkingRoutes} from '../../game/map-transitions.mjs';
import {EARTH_NEXT_GATE} from '../../game/earth-journey.mjs';
test('ordinary walking across the old field gate does not invoke a map transition',()=>{
 const progress={lakeCrossed:true,earthResolved:true};
 assert.equal(walkingTransition('world',{x:61,z:-10},{x:62,z:-10},progress),undefined);
 assert.equal(walkingTransition('world',{x:62,z:-10},{x:61,z:-10},progress),undefined);
 assert.ok(!walkingRoutes('world',progress).some(r=>r.id==='earth-next'));
});
import {EAST_PORT_GATE} from '../../game/east-port-layout.mjs';
import {walkContinuous,continuousWalkable,toContinuousWorld,WIND_ROADS,WIND_JOIN_START,WIND_BRIDGE,WIND_VILLAGE} from '../../game/wind-field-model.mjs';
test('old road joins the wind region using only continuous step distances and preserves story lock',()=>{
 const p={x:59.95,z:-10},start={...p};
 assert.equal(continuousWalkable(68,-10,.16,true,false),false);
 for(const road of WIND_ROADS.slice(0,2)){
  for(const waypoint of road){
   const q=toContinuousWorld(waypoint),d=Math.hypot(q.x-p.x,q.z-p.z);if(!d)continue;
   assert.ok(Math.abs(walkContinuous(p,(q.x-p.x)/d,(q.z-p.z)/d,d,null,true,true)-d)<.05,JSON.stringify(q));
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.05);
  }
 }
 for(const waypoint of [...WIND_ROADS[1]].reverse().concat([...WIND_ROADS[0]].reverse())){
  const q=toContinuousWorld(waypoint),d=Math.hypot(q.x-p.x,q.z-p.z);if(!d)continue;
  assert.ok(walkContinuous(p,(q.x-p.x)/d,(q.z-p.z)/d,d,null,true,true)>d-.05,JSON.stringify(q));
 }
 const d=Math.hypot(start.x-p.x,start.z-p.z);assert.ok(walkContinuous(p,-1,0,d,null,true,true)>d-.05);
 assert.ok(Math.hypot(start.x-p.x,start.z-p.z)<.06);
});
import {loadSuspend,writeSuspend,loadRecord,writeRecord} from '../../game/suspend.mjs';
test('unified coordinate saves retain the wind region and progress',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const save={zone:'world',...toContinuousWorld(EAST_PORT_GATE.back),face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
 assert.ok(writeSuspend(storage,save));assert.deepEqual(loadSuspend(storage),save);
 assert.ok(writeRecord(storage,save));assert.deepEqual(loadRecord(storage),save);
 assert.equal(writeSuspend(storage,{...save,earthResolved:false}),false);
});
import * as T from '../../game/assets/three.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
test('one scene retains the old mesh, sky and light and extends terrain in world coordinates',()=>{
 const scene=new T.Scene(),old=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()),sun=new T.DirectionalLight();
 old.name='old-western-land';scene.add(old,sun);
 const west={height:(x,z)=>overlandFloor(x,z,overlandGrid(true),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const unified=buildConnectedWind(scene,true,null,west);
 const hero={x:64.5,z:-10},cam=new T.PerspectiveCamera(72,1,.09,170);cam.position.set(64.5,15,7);
 unified.update(0,false,cam,hero);
 assert.equal(scene.getObjectByName('old-western-land'),old);
 assert.equal(scene.children.filter(o=>o.isLight).length,1);
 assert.equal(scene.getObjectByName('shared-daylight-sky'),undefined);
 let checked=0;
 scene.traverse(o=>{if(!o.geometry?.attributes.soilPaint)return;const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i+=89){assert.ok(p.getX(i)>=65);if(p.getX(i)===65){assert.ok(Math.abs(p.getY(i)-west.height(65,p.getZ(i)))<.002);checked++;}}
 });
 assert.ok(checked>0,'the two actual terrain meshes meet at the same height');
 const deck=scene.getObjectByName('wind-bridge');assert.ok(deck);
 assert.ok(Math.abs(deck.position.x-toContinuousWorld(WIND_BRIDGE.a).x-(WIND_BRIDGE.b.x-WIND_BRIDGE.a.x)/2)<.01);
});
import {buildOverland} from '../../game/overland-scene.mjs';
test('actual western scenery and new geometry share one walking obstacle model throughout the route',()=>{
 const scene=new T.Scene(),west=buildOverland(scene,false,true,false,false,true),world=buildConnectedWind(scene,false,null,west);
 world.setResolved(true);
 const p={x:59.95,z:-10};
 for(const q0 of [...WIND_ROADS[0],...WIND_ROADS[1]]){
  const q=toContinuousWorld(q0),d=Math.hypot(q.x-p.x,q.z-p.z);if(!d)continue;
  const n=walkContinuous(p,(q.x-p.x)/d,(q.z-p.z)/d,d,world.obstacles,true,true);
  assert.ok(n>d-.05,JSON.stringify({q,p,n,d}));
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.05);
 }
 const cam=new T.PerspectiveCamera(72,1,.09,180);cam.position.set(p.x+5,16,p.z+13);world.update(0,false,cam,p);
 assert.equal(scene.children.filter(o=>o.isDirectionalLight).length,1);
 assert.equal(scene.children.filter(o=>o.name==='shared-daylight-sky').length,1);
 assert.equal(scene.getObjectByName('preserved-western-neighborhood'),undefined,'do not clone the western scene');
});

test('the unified broad field contains only real terrain, not the old decorative mountain ranges',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),west=buildOverland(scene,soft,true,false,false,true);
  const mountains=[];scene.traverse(o=>{if(o.userData.naturalRidges)mountains.push(o.name);});
  assert.deepEqual(mountains,[],'background-only ranges must not enter the shared field scene');
  // The actual mountain north of the pottery road must remain both steep and
  // rendered at its original terrain height, rather than deleting mountain land.
  const x=25,z=-25,y=overlandFloor(x,z,overlandGrid(soft),true);
  assert.ok(y>6,'the actual mountain still exists');
  const ray=new T.Raycaster(new T.Vector3(x,80,z),new T.Vector3(0,-1,0));
  scene.updateMatrixWorld(true);
  const surfaces=scene.children.filter(o=>o.userData.surface&&o.visible);
  const hit=ray.intersectObjects(surfaces,false)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.01,'drawn mountain matches real terrain height');
 }
});
