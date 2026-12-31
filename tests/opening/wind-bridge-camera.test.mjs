import test from 'node:test';
import assert from 'node:assert/strict';
import {WIND_BRIDGE,toContinuousWorld,windTerrain} from '../../game/wind-field-model.mjs';
import {roadsideExplorationFrame,roadsideInputYaw,bridgeCameraWeight,BRIDGE_VIEW_YAW} from '../../game/walking-camera.mjs';
import {lookOverland,overlandBattleBasePose,OVERLAND_YAW} from '../../game/overland.mjs';
import {relativeMotion} from '../../game/view.mjs';
const {a,b}=WIND_BRIDGE,L=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/L,v=(b.z-a.z)/L;
const pos=(s,t=0)=>({x:a.x+u*s-v*t,z:a.z+v*s+u*t}),height=()=>WIND_BRIDGE.y;
test('side-on bridge view looks along sea normal, movement right follows bridge axis',()=>{
 const hero=pos(L*.5);assert.equal(bridgeCameraWeight(hero,'windfield'),1);assert.equal(bridgeCameraWeight(toContinuousWorld(hero),'world'),1);
 for(const aspect of [.46,2.17]){
  const {pose,yaw}=roadsideExplorationFrame(hero,height,aspect,'windfield');const dir=pose.focus.map((x,i)=>x-pose.eye[i]);
  assert.ok(Math.abs((dir[0]*u+dir[2]*v)/Math.hypot(dir[0],dir[2]))<.001);
  assert.ok(Math.abs(dir[1]/Math.hypot(dir[0],dir[2]))<.19);
  assert.ok(Math.abs(roadsideInputYaw(hero,'windfield')-BRIDGE_VIEW_YAW)<1e-8);
  const motion=relativeMotion(1,0,yaw);assert.ok(motion[0]*u+motion[1]*v>.999);
 }
 for(const dist of [20,40,80])assert.equal(windTerrain(hero.x+Math.sin(BRIDGE_VIEW_YAW)*dist,hero.z-Math.cos(BRIDGE_VIEW_YAW)*dist).kind,'sea');
});
test('smooth entry and exit both directions, no effect outside bridge',()=>{
 for(const s of [-8,L+8])assert.equal(bridgeCameraWeight(pos(s),'windfield'),0);
 assert.equal(bridgeCameraWeight(pos(L*.5,8),'windfield'),0);
 const e=WIND_BRIDGE.extend,t=bridgeCameraWeight(pos(-e-.8),'windfield');assert.ok(t>0&&t<1);
 assert.equal(bridgeCameraWeight(pos(-e),'windfield'),1);
 assert.equal(bridgeCameraWeight(pos(L+e),'windfield'),1);
 assert.ok(Math.abs(t-bridgeCameraWeight(pos(L+e+.8),'windfield'))<1e-8);
 assert.deepEqual(roadsideExplorationFrame(pos(L*.5),height,2,'windfield',true).pose,overlandBattleBasePose(pos(L*.5),height(),2));
 const ordinary={x:164,z:165};assert.deepEqual(roadsideExplorationFrame(ordinary,height,2,'windfield').pose,lookOverland(ordinary,height(),2));
});

import {VILLAGE_GATES,walkContinuous,toWindAtlas,bridgeCoordinates} from '../../game/wind-field-model.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
const connected={lakeCrossed:true,earthResolved:true,windStoryFlags:31};
test('holding right from the west village traverses the deck with bridge camera until directly reaching the east village',()=>{
 const p=toContinuousWorld(VILLAGE_GATES.northReturn);
 let route=null;
 for(let i=0;i<700&&!route;i++){
  assert.equal(bridgeCameraWeight(p,'world'),1,'never return to wide field camera on the traversable bridge');
  const before={...p},[x,z]=relativeMotion(1,0,roadsideInputYaw(p,'world'));
  assert.ok(walkContinuous(p,x,z,.075,null,true,true,true)>0,'constant right movement remains on the bridge');
  route=walkingTransition('world',before,p,connected);
 }
 assert.equal(route?.map,'east-port');
 const localExit=walkingRoutes('east-port',connected).find(r=>r.id==='east-port-exit');
 assert(localExit);
 const q={...localExit.position};
 assert.equal(bridgeCameraWeight(q,'world'),1);
 let west=null;
 for(let i=0;i<700&&!west;i++){
  assert.equal(bridgeCameraWeight(q,'world'),1);
  const before={...q},[x,z]=relativeMotion(-1,0,roadsideInputYaw(q,'world'));
  assert.ok(walkContinuous(q,x,z,.075,null,true,true,true)>0);
  west=walkingTransition('world',before,q,connected);
 }
 assert.equal(west?.map,'bridge-village');
});

test('the completed landing stride stays in the horizon rig during the outgoing fade',()=>{
 const e=WIND_BRIDGE.extend;
 for(const overshoot of [.01,.131,.38,.50])for(const side of [-1.05,0,1.05]){
  for(const s of [-e-overshoot,L+e+overshoot]){
   const p=toContinuousWorld(pos(s,side));
   assert.equal(bridgeCameraWeight(p,'world'),1);
   assert.ok(Math.abs(roadsideInputYaw(p,'world')-BRIDGE_VIEW_YAW)<1e-8);
  }
 }
 // Exact sampled WebKit render frame, after the east contact line was crossed.
 assert.equal(bridgeCameraWeight({x:123.43,z:-114.49},'world'),1);
});
