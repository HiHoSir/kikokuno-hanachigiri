import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {LAKE_ROOM_PLOTS} from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakesidePose,lakesideSceneryPose} from '../../game/lakeside-view.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';

test('every village entrance is exposed from its approach in the actual fixed camera, including narrow screens',()=>{
 for(const soft of [true,false]){
 const scene=new T.Scene();Object.assign(scene.userData,{lakeExteriors:true,lakeCarpentry:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true,natureCraft:true,naturePolish:true,lakeFrontEntry:true});
 const stage=buildLakeside(scene,soft,true,false);scene.updateMatrixWorld(true);
 const failures=[];
 for(const plot of LAKE_ROOM_PLOTS){
  const d=plot.door,y=stage.height(d.x,plot.z+plot.d/2+.14)+.88;
  for(const aspect of [.462,.57,2.16])for(const camPose of [lakesidePose,lakesideSceneryPose]){
   for(const distance of [.075,.65,1.1,1.7]){
    const hero={x:d.x,z:d.z+distance};
    const fov=aspect<1?Math.min(66,53+(1-aspect)*17):52;
    const pose=camPose(hero,stage.height,aspect,fov),camera=new T.PerspectiveCamera(pose.fov,aspect,.05,130);
    camera.position.fromArray(pose.eye);camera.lookAt(...pose.focus);applyWalkingLens(camera,portraitCenterShift(camera,pose,hero,stage.height(hero.x,hero.z)+.7,true));camera.updateMatrixWorld(true);
    for(const offset of [-.22,0,.22]){
     const point=new T.Vector3(d.x+offset,y,d.front+.12),ndc=point.clone().project(camera);
     const delta=point.clone().sub(camera.position);
     const hit=new T.Raycaster(camera.position,delta.clone().normalize(),.05,delta.length()-.055).intersectObjects(scene.children,true)[0];
     if(hit||Math.abs(ndc.x)>.93||Math.abs(ndc.y)>.93)failures.push({id:plot.id,aspect,camera:camPose.name,distance,offset,hit:hit?.object.name||hit?.object.parent?.name,ndc:ndc.toArray().slice(0,2)});
    }
   }
  }
 }
 assert.deepEqual(failures,[],JSON.stringify(failures.slice(0,10)));
 }
});

test('moved houses keep old indoor saves and the lodging checkpoint usable',async()=>{
 const {PREVIOUS_LAKE_DOORS}=await import('../../game/lakeside.mjs');
 const {loadSuspend}=await import('../../game/suspend.mjs');
 const {innCheckpoint,LAKE_INN}=await import('../../game/inn-checkpoint.mjs');
 const base={version:1,zone:'lake',face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,money:19};
 for(const [id,prev] of Object.entries(PREVIOUS_LAKE_DOORS)){
  const d=LAKE_ROOM_PLOTS.find(p=>p.id===id).door;
  const saved={...base,x:prev.x,z:prev.z+.075,interior:{id,x:101,z:202,heading:.5}};
  const actual=loadSuspend({getItem:()=>JSON.stringify(saved)});
  assert.deepEqual(actual?.interior,saved.interior);
  assert.equal(actual.x,d.x);assert.equal(actual.z,d.z+.075);
  assert.equal(actual.money,19);
 }
 const prev=PREVIOUS_LAKE_DOORS.inn;
 const saved={...base,x:prev.x,z:prev.z+.075,lastInn:LAKE_INN,rescueLoss:5};
 const actual=loadSuspend({getItem:()=>JSON.stringify(saved)});
 assert.equal(actual?.x,innCheckpoint(LAKE_INN).x);assert.equal(actual?.rescueLoss,5);
});

test('the same six door approaches and thresholds stay usable after the lake water returns',async()=>{
 const {walkable,stepLake,crossedLakeRoom}=await import('../../game/lakeside.mjs');
 const scene=new T.Scene();Object.assign(scene.userData,{lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,sawaneRegional:true,natureCraft:true});
 const stage=buildLakeside(scene,true,true,false);
 for(const restored of [false,true])for(const plot of LAKE_ROOM_PLOTS){
  const d=plot.door,hero={x:plot.from[0],z:plot.from[1]};
  for(const target of [{x:plot.path[1][0],z:plot.path[1][1]},{x:d.x,z:d.z+.075}]){
   for(let step=0;step<500;step++){
    const dx=target.x-hero.x,dz=target.z-hero.z,length=Math.hypot(dx,dz);
    if(length<.035)break;
    assert.ok(stepLake(hero,dx/length,dz/length,Math.min(.06,length),stage.obstacles,restored)>.001,plot.id+' approach');
   }
   assert.ok(Math.hypot(hero.x-target.x,hero.z-target.z)<.035,plot.id+' route');
  }
  assert.ok(walkable(hero.x,hero.z,.16,restored),plot.id+' landing');
  const from={...hero};
  stepLake(hero,0,-1,.34,stage.obstacles,restored);
  assert.equal(crossedLakeRoom(from,hero)?.id,plot.id);
 }
});
