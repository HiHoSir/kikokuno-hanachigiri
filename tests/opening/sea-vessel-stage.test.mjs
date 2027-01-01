import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {WIND_BRIDGE,windTerrain,toContinuousWorld,windBridgeAt,windWalkable,windFloor} from '../../game/wind-field-model.mjs';
import {BRIDGE as authoredBridge,terrain as atlasTerrain} from '../../game/world-expedition-model.mjs';
import {roadsideExplorationFrame} from '../../game/walking-camera.mjs';
import {VESSELS,activeVessel,canBoardVessel,canNavigateVessel,OFFSHORE_KAISEN,INNER_SEA,mainVesselUpgrade} from '../../game/sea-vessel-stage.mjs';
import {mountOffshoreKaisen} from '../../game/offshore-kaisen-scene.mjs';
test('wind bond opens a two-seat inner sea vessel; third member blocks boarding until main shipyard upgrade',()=>{
 assert.equal(activeVessel({windBond:false}),null);
 assert.equal(activeVessel({windBond:true,partySize:2}),VESSELS.inner);
 assert.equal(canBoardVessel(VESSELS.inner,2),true);
 assert.equal(canBoardVessel(VESSELS.inner,3),false);
 assert.equal(activeVessel({windBond:true,partySize:3,shipUpgraded:false}),VESSELS.inner);
 assert.equal(mainVesselUpgrade({windBond:true,fireResolved:false,shipyardEvent:true}),false);
 assert.equal(mainVesselUpgrade({windBond:true,fireResolved:true,shipyardEvent:false}),false);
 assert.equal(mainVesselUpgrade({windBond:true,fireResolved:true,shipyardEvent:true}),true);
 assert.equal(activeVessel({windBond:true,partySize:4,shipUpgraded:true}),VESSELS.outer);
 assert.ok(canBoardVessel(VESSELS.outer,4));
 assert.ok(!canBoardVessel(VESSELS.outer,5));
});
test('inner ship can cross the actual inner sea but cannot reach the offshore treasure ship; upgraded craft can',()=>{
 const water=p=>({kind:windTerrain(p.x,p.z).kind,bridge:windTerrain(p.x,p.z).bridge});
 for(let x=235;x<=257;x+=.5)assert.ok(canNavigateVessel(VESSELS.inner,{x,z:53.7},{partySize:2,terrain:water}),x);
 assert.ok(!canNavigateVessel(VESSELS.inner,OFFSHORE_KAISEN,{partySize:2,terrain:water}));
 assert.ok(canNavigateVessel(VESSELS.outer,OFFSHORE_KAISEN,{partySize:4,terrain:water}));
 assert.equal(windTerrain(OFFSHORE_KAISEN.x,OFFSHORE_KAISEN.z).kind,'sea');
 assert.equal(atlasTerrain(OFFSHORE_KAISEN.x,OFFSHORE_KAISEN.z,5).kind,'sea');
 assert.ok(!canNavigateVessel(VESSELS.outer,{x:223,z:54},{partySize:4,terrain:water}));
 const reef=()=>({kind:'sea',reef:true}),rock=()=>({kind:'sea',blockedRock:true});
 assert.ok(!canNavigateVessel(VESSELS.inner,{x:245,z:53},{partySize:2,terrain:reef}));
 assert.ok(canNavigateVessel(VESSELS.outer,{x:245,z:53},{partySize:4,terrain:reef}));
 assert.ok(!canNavigateVessel(VESSELS.outer,{x:245,z:53},{partySize:4,terrain:rock}));
});
test('the offshore ship is a faint horizon-scale silhouette in both orientations',()=>{
 const scene=new T.Scene(),s=mountOffshoreKaisen(scene,{convert:toContinuousWorld,seaY:-.3});scene.updateMatrixWorld(true);
 const p=toContinuousWorld(OFFSHORE_KAISEN);assert.ok(Math.hypot(s.root.position.x-p.x,s.root.position.z-p.z)<.001);
 // The bridge's west landward extension can change independently of the
 // authored water-span vista. Test an actual, traversable 2.57m viewing
 // interval surrounding the original atlas midpoint, not the deck's mutable
 // geometric midpoint (which shifts when either landward approach changes).
 for(const f of [.46,.50,.54]){
  const viewpoint={x:authoredBridge.a.x+(authoredBridge.b.x-authoredBridge.a.x)*f,z:authoredBridge.a.z+(authoredBridge.b.z-authoredBridge.a.z)*f};
  assert.ok(windBridgeAt(viewpoint,.16)&&windWalkable(viewpoint.x,viewpoint.z,.16),'vista remains physically walkable on the bridge');
  assert.equal(windFloor(viewpoint),WIND_BRIDGE.y,'viewpoint is at deck height');
  const mid=toContinuousWorld(viewpoint);
  assert.ok(Math.hypot(p.x-mid.x,p.z-mid.z)>=100,'real site at least 100m offshore');
  for(let t=.08;t<=1;t+=.01){const a=mid.x+(p.x-mid.x)*t+85,b=mid.z+(p.z-mid.z)*t+175;assert.equal(atlasTerrain(a,b,5).kind,'sea','clear ocean sightline');}
  for(const aspect of [852/393,393/852]){
   const frame=roadsideExplorationFrame(mid,()=>windFloor(viewpoint),aspect,'world');
   assert.ok(frame.bridgeWeight>.98);
   const pose=frame.pose,camera=new T.PerspectiveCamera(pose.fov,aspect,.09,160);camera.position.set(...pose.eye);camera.lookAt(...pose.focus);camera.updateMatrixWorld();
   const bounds=new T.Box3().setFromObject(s.root),center=bounds.getCenter(new T.Vector3()).project(camera);
   assert.ok(Math.abs(center.x)<.9&&Math.abs(center.y)<.9,'visible ship');
   const sizes=[];
   for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])sizes.push(new T.Vector3(x,y,z).project(camera));
   const w=Math.max(...sizes.map(q=>q.x))-Math.min(...sizes.map(q=>q.x));
   const h=Math.max(...sizes.map(q=>q.y))-Math.min(...sizes.map(q=>q.y));
   assert.ok(w>.015&&w<(aspect<.75?.25:.085)&&h<.09,'small distant boat without altering portrait camera');
  }
 }
 s.update(4);assert.ok(Math.abs(s.root.position.y+.3)<.09);
});
import {makeWorldBoat} from '../../game/world-expedition-scene.mjs';
test('the small inner-sea ship has a real larger two-seat hull with separate seat space',()=>{
 const boat=makeWorldBoat(),bounds=new T.Box3().setFromObject(boat),size=bounds.getSize(new T.Vector3());
 assert.ok(size.z>=4.65,'long enough for two characters and mast');
 assert.ok(size.x>=1.8,'wider hull');
 const {seats,length,width}=VESSELS.inner;
 assert.equal(seats.length,2);
 assert.ok(Math.abs(seats[0].z-seats[1].z)>1.7);
 assert.ok(seats.every(s=>Math.abs(s.z)<length*.35&&Math.abs(s.x)<width*.3));
 // Each seat is actual mesh geometry, not a virtual slot floating on water.
 const ray=new T.Raycaster();
 for(const s of seats){
  ray.set(new T.Vector3(s.x,1.5,s.z),new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(boat,false)[0];
  assert.ok(hit);assert.ok(Math.abs(hit.point.y-s.y)<.04);
 }
});
test('small boat can travel along the old continent, the forest coast and fire strait while not crossing to the outer sea',()=>{
 const water=p=>windTerrain(p.x,p.z);
 for(const [x,z] of [[25,157],[40,111],[35,170],[208,90],[290,105],[308,95],[314,110],[338,65]]) {
  assert.ok(canNavigateVessel(VESSELS.inner,{x,z},{partySize:2,terrain:water}),`coastal water ${x},${z}`);
 }
 for(const [x,z] of [[109.5,27.3],[238,180],[350,160],[-20,50],[500,375]]) {
  assert.equal(canNavigateVessel(VESSELS.inner,{x,z},{partySize:2,terrain:water}),false,`outer or unfinished waters ${x},${z}`);
 }
});
