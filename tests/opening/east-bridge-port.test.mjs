import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../../game/east-port-layout.mjs';
import * as W from '../../game/wind-field-model.mjs';
import {walkingTransition} from '../../game/map-transitions.mjs';
import {roomExteriorPoint,crossedRoomEntrance,roomTemplateFor} from '../../game/room-entrances.mjs';
const progress={lakeCrossed:true,earthResolved:true,windStoryFlags:31};
test('port is a compact field symbol with independent directed entrance and real coastline',()=>{
 const {field,inside,exit,back}=L.EAST_PORT_GATE;
 assert.ok(L.EAST_PORT.plots.length>=9);
 assert.ok(W.windWalkable(field.x+.20,field.z));
 assert.ok(W.windWalkable(L.EAST_PORT.x,L.EAST_PORT.z));
 assert.ok(!W.windWalkable(213,62));
 assert.ok(W.windWalkable(218,57.8),'old artificial inland footprint is explorable again');
 const from={x:field.x-.35,z:field.z},to={x:field.x+.20,z:field.z};
 assert.equal(walkingTransition('world',W.toContinuousWorld(from),W.toContinuousWorld(to),progress)?.map,'east-port');
 assert.equal(walkingTransition('world',W.toContinuousWorld(to),W.toContinuousWorld(from),progress),undefined);
 assert.ok(W.eastPortWalkable(inside.x,inside.z));
 assert.equal(walkingTransition('east-port',{x:exit.x+.25,z:exit.z},{x:exit.x-.25,z:exit.z},progress)?.map,'world');
 assert.ok(W.windWalkable(back.x,back.z));
 for(const offset of [-.75,0,.75]){const a={x:field.x-.35,z:field.z+offset},b={x:field.x+.20,z:field.z+offset};assert.ok(W.windWalkable(b.x,b.z));assert.equal(walkingTransition('world',W.toContinuousWorld(a),W.toContinuousWorld(b),progress)?.map,'east-port');}
});
test('all distinct building doors are walkable and grounded, field harbor is geographically distinct from local inland coordinates',()=>{
 for(const p of L.EAST_PORT.plots){
  const d=roomExteriorPoint('east-port',p.id);
  assert.ok(d,p.id);assert.ok(W.eastPortWalkable(d.x,d.z),p.id);
  assert.equal(crossedRoomEntrance('east-port',{x:d.x,z:p.door.front+.76},{x:d.x,z:p.door.front+.31})?.id,p.id);
  assert.ok(roomTemplateFor('east-port',p.id));
  assert.ok(!roomExteriorPoint('world',p.id));
  for(const q of L.EAST_PORT.plots)if(q!==p)assert.ok(Math.abs(p.x-q.x)>(p.w+q.w)/2+.55||Math.abs(p.z-q.z)>(p.d+q.d)/2+.55,p.id+' '+q.id);
  const top=Math.max(...[-1,1].flatMap(x=>[-1,1].map(z=>W.eastPortFloor({x:p.x+x*p.w/2,z:p.z+z*p.d/2}))));
  assert.ok(top-W.eastPortFloor(d)<.65,p.id+' tall foundation');
 }
 const p={x:W.WIND_PIER.b.x-.3,z:W.WIND_PIER.b.z};
 assert.ok(W.windWalkable(p.x,p.z));assert.equal(W.eastPortLocalTerrain(p.x,p.z).kind,'land');assert.notDeepEqual(W.eastPortFieldPoint(p),p);
});
import {loadSuspend,loadRecord,writeSuspend,writeRecord,canRecordAt} from '../../game/suspend.mjs';
import {innCheckpoint,EAST_PORT_INN} from '../../game/inn-checkpoint.mjs';
import {roomResidents} from '../../game/runtime/lake-interior-3d/residents.mjs';
const safeState={face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian']};
const storage=()=>({data:new Map(),getItem(k){return this.data.get(k)??null},setItem(k,v){this.data.set(k,v)}});
test('all doors and the east exit are reachable from the new entrance',()=>{
 const g=.25,nearest=p=>[Math.round(p.x/g),Math.round(p.z/g)],start=nearest(L.EAST_PORT_GATE.inside),todo=[start],seen=new Set([start.join(',')]);
 for(let i=0;i<todo.length;i++){const [x,z]=todo[i];for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const next=[x+u,z+v],k=next.join(','),p={x:next[0]*g,z:next[1]*g};
 if(seen.has(k)||!W.eastPortWalkable(p.x,p.z)||Math.abs(W.eastPortFloor(p)-W.eastPortFloor({x:x*g,z:z*g}))>.4)continue;seen.add(k);todo.push(next);
 }}
 assert.ok(seen.size*g*g>350);
 for(const p of [...L.EAST_PORT.plots.map(p=>p.door),L.EAST_PORT_HARBOR_GATE.exit])assert.ok(seen.has(nearest(p).join(',')),JSON.stringify(p));
});
test('old island saves migrate to the independent port without resetting progress; recording stays in the correct inn',()=>{
 const st=storage(),destination={...W.WIND_VILLAGE,zone:'windfield'};
 st.setItem('hanachigiri:story:suspend',JSON.stringify({...safeState,...destination,version:1}));
 const old=loadSuspend(st);assert.equal(old.zone,'east-port');assert.ok(W.eastPortWalkable(old.x,old.z));assert.deepEqual(old.handled,safeState.handled);
 st.setItem('hanachigiri:story:record',JSON.stringify({...safeState,...destination,version:1}));
 const recorded=loadRecord(st);assert.equal(recorded.zone,'world');assert.ok(W.continuousWalkable(recorded.x,recorded.z,.16,true,true));
 for(const p of L.EAST_PORT.plots){
  const loc=roomExteriorPoint('east-port',p.id),interior={id:p.id,x:100,z:100,heading:0};
  assert.ok(writeSuspend(st,{...safeState,zone:'east-port',...loc,interior}));assert.deepEqual(loadSuspend(st).interior,interior);
 }
 const inn=innCheckpoint(EAST_PORT_INN);assert.equal(inn.zone,'east-port');assert.ok(canRecordAt('east-port',EAST_PORT_INN));
 assert.ok(writeRecord(st,{...safeState,...inn,lastInn:EAST_PORT_INN,interior:{id:EAST_PORT_INN,x:100,z:100,heading:0}}));assert.equal(loadRecord(st).lastInn,EAST_PORT_INN);
});
test('port occupants never duplicate an outdoor resident or another interior',()=>{
 const ids=new Set(L.EAST_PORT_PEOPLE.map(n=>n.id));
 for(const p of L.EAST_PORT.plots)for(const n of roomResidents(p.template,false,'east-port',p.id)){assert.ok(!ids.has(n.id),n.id);ids.add(n.id);}
 assert.ok(ids.size>=14);
});

test('street fronts and the wide forecourt remain walkable and separated',()=>{
 const north=L.EAST_PORT.plots.filter(p=>p.z<51),south=L.EAST_PORT.plots.filter(p=>p.z>56);
 assert.equal(north.length,4);assert.equal(south.length,5);
 assert.ok(north.every(p=>p.door.front===north[0].door.front));
 assert.ok(Math.min(...south.map(p=>p.z-p.d/2))-Math.max(...north.map(p=>p.z+p.d/2))>=6);
 for(const p of L.EAST_PORT.plots){
  assert.ok(L.eastPortPathDistance(p.door)<.15,p.id);
  assert.ok(W.eastPortWalkable(p.door.x,p.door.z));
 }
});
test('existing east port room saves move to the new door and blocked outdoor saves recover without losing progress',()=>{
 const st=storage(),p=L.EAST_PORT.plots.find(p=>p.id==='east-port-home-b');
 const room={id:p.id,x:100,z:100,heading:0};
 st.setItem('hanachigiri:story:suspend',JSON.stringify({...safeState,zone:'east-port',x:222.66,z:48.605,interior:room,version:1}));
 const indoor=loadSuspend(st);
 assert.ok(indoor);assert.deepEqual(indoor.interior,room);
 assert.deepEqual({x:indoor.x,z:indoor.z},roomExteriorPoint('east-port',p.id));
 st.setItem('hanachigiri:story:suspend',JSON.stringify({...safeState,zone:'east-port',x:229.7,z:48.5,version:1}));
 assert.ok(!W.eastPortWalkable(229.7,48.5));
 const outdoor=loadSuspend(st);
 assert.ok(outdoor);assert.ok(W.eastPortWalkable(outdoor.x,outdoor.z));assert.deepEqual(outdoor.handled,safeState.handled);
});

import * as T from '../../game/assets/three.mjs';
import {lakeCarpentry} from '../../game/architecture.mjs';
import {meshData,geometryFor} from '../../game/ink-props.mjs';
import {localExplorationPose,portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';
test('the actual common camera can see every door from its own approach, without another house in front',()=>{
 const floor=(x,z)=>W.eastPortFloor({x,z});
 const meshes=L.EAST_PORT.plots.map(p=>{
  const g=meshData(),high=Math.max(floor(p.x,p.z),...[-1,1].flatMap(i=>[-1,1].map(j=>floor(p.x+i*p.w/2,p.z+j*p.d/2))));
  const y=Math.max(floor(p.x,p.z),high-.14)+.055;
  lakeCarpentry(g,{...p,y,id:p.kind,detailed:true,exterior:true});
  return {p,y,mesh:new T.Mesh(geometryFor(g),new T.MeshBasicMaterial({side:T.DoubleSide}))};
 });
 const ray=new T.Raycaster();
 for(const {p,y} of meshes)for(const aspect of [852/393,393/852])for(const offset of (p.z<51?[.25,.8,1.4,2.0,3.0]:[.25,.8,1.4,2.0])){
  const hero={x:p.door.x,z:p.door.z+offset};
  assert.ok(W.eastPortWalkable(hero.x,hero.z),p.id+' approach '+offset);
  const pose=localExplorationPose(hero,floor,aspect);
  const eye=new T.Vector3(...pose.eye);
  const cam=new T.PerspectiveCamera(pose.fov,aspect,.1,100);
  cam.position.copy(eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
  applyWalkingLens(cam,portraitCenterShift(cam,pose,hero,floor(hero.x,hero.z)+.72,true));
  for(const [dx,dy] of [[0,.45],[0,1.1],[-.27,.82],[.27,.82]]){
   const target=new T.Vector3(p.door.x+dx,y+dy,p.door.front+.07);
   const screen=target.clone().project(cam);
   assert.ok(Math.abs(screen.x)<.97&&Math.abs(screen.y)<.97,p.id+' doorway outside screen');
   const direction=target.clone().sub(eye),distance=direction.length();
   ray.set(eye,direction.normalize());ray.far=distance-.025;
   const obstruction=meshes.filter(q=>q.p!==p).find(q=>ray.intersectObject(q.mesh,false).length);
   assert.ok(!obstruction,p.id+' door blocked by '+obstruction?.p.id+' at '+aspect.toFixed(2)+' / '+offset);
  }
 }
});
