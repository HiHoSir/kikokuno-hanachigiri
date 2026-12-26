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
 const t=bridgeCameraWeight(pos(0),'windfield');assert.ok(t>0&&t<1);
 assert.ok(bridgeCameraWeight(pos(1),'windfield')>t);
 assert.ok(Math.abs(bridgeCameraWeight(pos(1),'windfield')-bridgeCameraWeight(pos(L-1),'windfield'))<1e-8);
 assert.deepEqual(roadsideExplorationFrame(pos(L*.5),height,2,'windfield',true).pose,overlandBattleBasePose(pos(L*.5),height(),2));
 const ordinary={x:164,z:165};assert.deepEqual(roadsideExplorationFrame(ordinary,height,2,'windfield').pose,lookOverland(ordinary,height(),2));
});
