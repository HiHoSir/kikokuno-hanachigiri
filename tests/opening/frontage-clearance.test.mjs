import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';import * as S from '../../game/shop-signs.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';import {LAKE_PLOTS} from '../../game/lakeside.mjs';
import {buildBridgeVillage,buildEastPort} from '../../game/wind-field-scene.mjs';import {BRIDGE_VILLAGE} from '../../game/wind-village-layout.mjs';import {EAST_PORT} from '../../game/east-port-layout.mjs';
import {localExplorationPose} from '../../game/walking-camera.mjs';
test('tea shop has a genuinely open visible doorway corridor, not an invisible pass-through fence',()=>{
 const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeFrontEntry:true});
 const stage=buildLakeside(scene,false,true,false);scene.updateMatrixWorld(true);const p=LAKE_PLOTS.find(p=>p.id==='tea'),z=p.door.front+.43;
 const mesh=scene.getObjectByName('lakeside-structures');assert.ok(mesh);
 for(const dx of [-.22,0,.22]){
  const x=p.door.x+dx,far=p.door.z+1.25,a=new T.Vector3(x,stage.height(x,far)+.35,far),b=new T.Vector3(x,stage.height(x,z)+.35,z),v=b.clone().sub(a);
  const ray=new T.Raycaster(a,v.clone().normalize(),0,v.length()-.015);
  assert.equal(ray.intersectObject(mesh,false).length,0,'tea fence blocks '+x);
 }
});
test('every wind village inn sign has its whole board in front of the roof',()=>{
 for(const layout of [BRIDGE_VILLAGE,EAST_PORT]){
  const scene=new T.Scene(),stage=layout===BRIDGE_VILLAGE?buildBridgeVillage(scene,false):buildEastPort(scene,false),p=layout.plots.find(p=>p.kind==='inn');
  scene.updateMatrixWorld(true);const house=scene.getObjectByName(p.id),sign=house.getObjectByName('shop-signs'),body=house.getObjectByName(p.id+'-carpentry');assert.ok(sign&&body);
  const s=sign.userData.shopSigns[0],hero={x:p.door.x,z:p.door.z+1.4};
  for(const aspect of [852/393,393/852]){
   const eye=new T.Vector3(...localExplorationPose(hero,stage.height,aspect).eye);
   for(const dx of [-s.w*.43,0,s.w*.43])for(const dy of [-s.h*.42,0,s.h*.42]){
    const target=new T.Vector3(s.x+dx,s.y+dy,s.z+.055),delta=target.clone().sub(eye),ray=new T.Raycaster(eye,delta.clone().normalize(),0,delta.length()-.025);
    assert.equal(ray.intersectObject(body,false).length,0,layout.id+' inn sign clipped '+dx+','+dy);
   }
  }
 }
});
test('all six bridge village entrances remain visible from the normal camera, not behind another house',()=>{
 const scene=new T.Scene(),stage=buildBridgeVillage(scene,false);scene.updateMatrixWorld(true);
 const plots=BRIDGE_VILLAGE.plots;
 for(const p of plots){
  const high=Math.max(stage.height(p.x,p.z),...[-1,1].flatMap(i=>[-1,1].map(j=>stage.height(p.x+i*p.w/2,p.z+j*p.d/2))));
  const y=Math.max(stage.height(p.x,p.z),high-.14)+.055;
  const other=plots.filter(q=>q!==p).map(q=>scene.getObjectByName(q.id+'-carpentry'));
  for(const aspect of [852/393,393/852])for(const offset of [.25,.8,1.4,1.8]){
   const hero={x:p.door.x,z:p.door.z+offset},eye=new T.Vector3(...localExplorationPose(hero,stage.height,aspect).eye);
   for(const dx of [-.25,0,.25])for(const dy of [.45,.82,1.1]){
    const target=new T.Vector3(p.door.x+dx,y+dy,p.door.front+.07),v=target.clone().sub(eye),ray=new T.Raycaster(eye,v.clone().normalize(),0,v.length()-.025);
    assert.equal(ray.intersectObjects(other,false).length,0,p.id+' at '+aspect+','+offset);
   }
  }
 }
});

import {buildEarthScene} from '../../game/earth-scene.mjs';
import {roomPlotsFor,crossedRoomEntrance} from '../../game/room-entrances.mjs';
import {stepLake} from '../../game/lakeside.mjs';
import {walkEarth} from '../../game/earth-journey.mjs';
import {walkBridgeVillage,walkEastPort} from '../../game/wind-field-model.mjs';

test('all 24 registered village doorways can be entered on foot at center and both edges',()=>{
 for(const soft of [true,false])for(const zone of ['lake','earth','bridge-village','east-port']){
  const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeFrontEntry:true,lakeInnDetail:true});
  const stage=zone==='lake'?buildLakeside(scene,soft,true,false):zone==='earth'?buildEarthScene(scene,'earth',soft):zone==='bridge-village'?buildBridgeVillage(scene,soft):buildEastPort(scene,soft);
  stage.setResolved?.(true);
  for(const p of roomPlotsFor(zone))for(const dx of [-.30,0,.30]){
   const from={x:p.door.x+dx,z:p.door.front+1.0},at={...from},len=.65;
   if(zone==='lake')stepLake(at,0,-1,len,stage.obstacles,true);
   else if(zone==='earth')walkEarth(zone,at,0,-1,len,stage.obstacles,true);
   else if(zone==='bridge-village')walkBridgeVillage(at,0,-1,len,stage.obstacles,true);
   else walkEastPort(at,0,-1,len,stage.obstacles);
   assert.equal(crossedRoomEntrance(zone,from,at)?.id,p.id,JSON.stringify({zone,soft,id:p.id,dx,at}));
  }
  stage.releaseWindChunks?.();
 }
});

test('all eleven mounted shop boards are visible across their full width in both orientations',()=>{
 for(const zone of ['lake','earth','bridge-village','east-port']){
  const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeFrontEntry:true,lakeInnDetail:true});
  const stage=zone==='lake'?buildLakeside(scene,false,true,false):zone==='earth'?buildEarthScene(scene,'earth',false):zone==='bridge-village'?buildBridgeVillage(scene,false):buildEastPort(scene,false);
  stage.setResolved?.(true);scene.updateMatrixWorld(true);
  const boards=[],structures=[];
  scene.traverse(o=>{
   if(!o.isMesh)return;
   if(o.name==='shop-signs')boards.push(...o.userData.shopSigns);
   if(/carpentry|cottages|structure|architecture-and-objects|building-|workshop|fence|local-entrance|local-gate|domestic-props|shrine|inn-footing/i.test(o.name)&&!/(shadow|water|fade-|foreground|grass|canopy)/i.test(o.name))structures.push(o);
  });
  assert.equal(boards.length,zone==='east-port'?2:3,zone);
  for(const s of boards){
   const p=roomPlotsFor(zone).find(p=>p.kind===s.kind||p.id===s.kind||(p.kind==='tea'&&s.kind==='goods'));
   assert.ok(p,zone+' '+s.kind);
   const hero={x:p.door.x,z:p.door.z+1.8};
   for(const aspect of [852/393,393/852]){
    const eye=new T.Vector3(...localExplorationPose(hero,stage.height,aspect).eye);
    for(const dx of [-s.w*.43,0,s.w*.43])for(const dy of [-s.h*.42,0,s.h*.42]){
     const target=new T.Vector3(s.x+dx,s.y+dy,s.z+.055),v=target.clone().sub(eye),ray=new T.Raycaster(eye,v.clone().normalize(),0,v.length()-.025);
     assert.equal(ray.intersectObjects(structures,false).length,0,JSON.stringify({zone,kind:s.kind,dx,dy,aspect}));
    }
   }
  }
  stage.releaseWindChunks?.();
 }
});

import {BRIDGES,LAKE_BRIDGE_RAIL,walkable as lakeWalkable} from '../../game/lakeside.mjs';
test('lakeside bridge side rails physically stop crossing, leaving the open deck traversable',()=>{
 for(const b of BRIDGES)for(const restored of [false,true]){
  for(const side of [-1,1]){
   const x=b.x+side*(b.width*.5-LAKE_BRIDGE_RAIL.inset);
   for(const dz of [-1.8,-.7,0,.7,1.8])assert.equal(lakeWalkable(x,b.z+dz,.16,restored),false);
   const p={x:b.x,z:b.z};stepLake(p,side,0,b.width,undefined,restored);assert.ok(Math.abs(p.x-b.x)<b.width*.5-LAKE_BRIDGE_RAIL.inset);
  }
  const p={x:b.x,z:b.z-b.length*.46};assert.ok(stepLake(p,0,1,b.length*.92,undefined,restored)>b.length*.92-.01);
 }
});
