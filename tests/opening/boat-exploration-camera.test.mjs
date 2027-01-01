import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {lookOverland,overlandGrid,overlandFloor,WORLD_EAST_LIMIT,OVERLAND_YAW} from '../../game/overland.mjs';
import {toContinuousWorld,toWindAtlas,innerSeaTerrain,windFloor} from '../../game/wind-field-model.mjs';
import {innerBoatFrame,innerHullClear,steerInner} from '../../game/inner-sea-route.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';
import {isExplorationEyeClear} from '../../game/exploration-camera-clearance.mjs';
import * as shared from '../../game/exploration-camera-clearance.mjs';
const subjects=(berth,time=0)=>{
 const f=innerBoatFrame(berth,time);
 const hero={...toContinuousWorld(f.hero),y:f.hero.y+.78};
 const passenger={...toContinuousWorld(f.passenger),y:f.passenger.y+.60};
 const deck=[{...hero,y:f.hero.y+.12},{...passenger,y:f.passenger.y+.12}];
 return {hero,passenger,deck,f};
};
const height=(x,z)=>x<=WORLD_EAST_LIMIT?overlandFloor(x,z,overlandGrid(false),true):windFloor(toWindAtlas({x,z}));
const yaw=pose=>Math.atan2(pose.focus[0]-pose.eye[0],pose.focus[2]-pose.eye[2]);
test('unobstructed small-boat exploration retains its exact shared wide-field pose',()=>{
 const {hero,deck,f}=subjects({x:240,z:34,yaw:0});
 const nominal=lookOverland(hero,f.hero.y,.46);
 assert.equal(shared.safeBoatExplorationPose(nominal,hero,deck,height),nominal);
});
test('north of the actual preserved mountains, valid hulls cannot bury camera or hide either traveler',()=>{
 let covered=0;
 for(const x of [110,112,116,120,124])for(const z of [122,124,126])for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const berth={x,z,yaw:heading};
  if(!innerHullClear(berth,innerSeaTerrain))continue;
  const {hero,passenger,deck,f}=subjects(berth);
  const nominal=lookOverland(hero,f.hero.y,.46);
  if(deck.every(p=>isExplorationEyeClear(nominal.eye,p,height)))continue;
  const safe=shared.safeBoatExplorationPose(nominal,hero,deck,height);
  assert.ok(deck.every(p=>isExplorationEyeClear(safe.eye,p,height)),JSON.stringify({berth,safe}));
  assert.ok(Math.abs(yaw(safe)-yaw(nominal))<1e-8,'same control azimuth');
  assert.equal(safe.fov,nominal.fov);
  assert.ok(Math.hypot(safe.eye[0]-hero.x,safe.eye[1]-hero.y,safe.eye[2]-hero.z)<35,'retain useful screen scale');
  for(const aspect of [.46,2.17]){
   const cam=new T.PerspectiveCamera(safe.fov,aspect,.09,160);cam.position.fromArray(safe.eye);cam.lookAt(...safe.focus);
   applyWalkingLens(cam,portraitCenterShift(cam,safe,hero,hero.y,true));cam.updateMatrixWorld(true);
   for(const point of [hero,passenger,...deck]){
    const ndc=new T.Vector3(point.x,point.y,point.z).project(cam);
    assert.ok(Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9&&ndc.z<1,JSON.stringify({berth,aspect,ndc:ndc.toArray()}));
   }
  }
  covered++;
 }
 assert.ok(covered>=20,'verify real obstructed shoreline at multiple headings');
});
test('sailing-only safety is applied to the final eased pose, never story, battle or lake boat cuts',()=>{
 const source=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(source,/const boatCameraSafety=explorationFrame&&boatFrame\?\.inner&&!storyCameraAnchor&&!hardLook/);
 assert.match(source,/safeBoatExplorationPose\(actual,cameraAnchor,boatCameraSubjects,stage.height,true\)/);
 const {hero,deck,f}=subjects({x:112,z:124,yaw:0});
 const base=lookOverland(hero,f.hero.y,.46);
 const safe=shared.safeBoatExplorationPose(base,hero,deck,height,true);
 assert.ok(deck.every(p=>isExplorationEyeClear(safe.eye,p,height)));
 assert.deepEqual([safe.eye[0],safe.eye[2]],[base.eye[0],base.eye[2]],'final safety lift does not snap camera in X/Z');
});

test('sailing and turning through the corrected northern coast keep the eased eye continuously clear',()=>{
 const berth={x:112,z:124,yaw:0},dt=1/30,ease=1-Math.pow(.0005,dt);
 const lerp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*ease);
 let previous=null,moved=0,checked=0;
 for(let i=0;i<400;i++){
  const direction=i<90?[Math.cos(OVERLAND_YAW),Math.sin(OVERLAND_YAW)]:i<180?[Math.sin(OVERLAND_YAW),-Math.cos(OVERLAND_YAW)]:i<290?[-Math.cos(OVERLAND_YAW),-Math.sin(OVERLAND_YAW)]:[0,1];
  moved+=steerInner(berth,...direction,4.2*dt,innerSeaTerrain);
  const {hero,deck,f}=subjects(berth,i*dt),target=shared.safeBoatExplorationPose(lookOverland(hero,f.hero.y,.46),hero,deck,height);
  previous??=target;
  const eased={...target,eye:lerp(previous.eye,target.eye),focus:lerp(previous.focus,target.focus)};
  const actual=shared.safeBoatExplorationPose(eased,hero,deck,height,true);
  assert.ok(deck.every(p=>isExplorationEyeClear(actual.eye,p,height)),JSON.stringify({berth,actual}));
  assert.ok(actual.eye[1]-eased.eye[1]<.12,'an eased camera should rarely need even a small extra emergency lift');
  assert.ok(Math.hypot(...previous.eye.map((v,k)=>actual.eye[k]-v))<.8,'no per-frame camera jump during continuous steering');
  previous=actual;checked++;
 }
 assert.ok(moved>12&&checked===400);
});
