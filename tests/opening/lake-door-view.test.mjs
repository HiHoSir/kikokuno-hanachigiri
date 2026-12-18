import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {LAKE_PLOTS} from '../../game/lakeside.mjs';
import {lakesidePose} from '../../game/lakeside-view.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';

test('the fishing house threshold is in view and unobstructed from the lane and entry in portrait and landscape',()=>{
 const scene=new T.Scene(),stage=buildLakeside(scene,true,true,false);
 scene.updateMatrixWorld(true);
 const plot=LAKE_PLOTS.find(p=>p.id==='home'),d=plot.door;
 const y=stage.height(d.x,plot.z+plot.d/2+.14)+.88;
 for(const aspect of [.462,.57,2.16])for(const [x,z] of [[-1,-33],[-1,-34],plot.from,[d.x,d.z+.075]]){
  const pose=lakesidePose({x,z},stage.height,aspect,58);
  const camera=new T.PerspectiveCamera(pose.fov,aspect,.05,130);
  camera.position.fromArray(pose.eye);camera.lookAt(...pose.focus);
  applyWalkingLens(camera,portraitCenterShift(camera,pose,{x,z},stage.height(x,z)+.7,true));
  camera.updateMatrixWorld(true);
  for(const offset of [-.22,0,.22]){
   const point=new T.Vector3(d.x+offset,y,d.front+.112),ndc=point.clone().project(camera);
   assert.ok(Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9,`door outside viewport: ${aspect}, ${x}, ${z}`);
   const line=point.clone().sub(camera.position);
   const ray=new T.Raycaster(camera.position,line.clone().normalize(),0,line.length()-.06);
   assert.equal(ray.intersectObjects(scene.children,true).length,0,`door obscured: ${aspect}, ${x}, ${z}, ${offset}`);
  }
 }
});
test('lake room iframe waits on the painted scene before becoming visible',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 const host=read('../../game/lake-rooms.mjs'), child=read('../../prototypes/current/dist/lake-interior-3d/main.mjs');
 assert.match(host,/background:#080b09;visibility:hidden;opacity:0/);
 assert.match(host,/if\(!stillOpen\(\)\|\|dlg.dataset.transition!=='loading'\)return;\s*dlg.dataset.transition='ready'/);
 assert.match(child,/r\.render\(state,cam\);\s*if\(!presented\)\{presented=true;live\?\.bridge\.presented\?\.\(\);\}/);
});

test('an old outdoor save covered by the relocated house resumes safely at its new doorstep',async()=>{
 const {loadSuspend}=await import('../../game/suspend.mjs');
 const plot=LAKE_PLOTS.find(p=>p.id==='home');
 const data={version:1,zone:'lake',x:plot.x,z:plot.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,money:19};
 const slot=loadSuspend({getItem:()=>JSON.stringify(data)});
 assert.equal(slot.x,plot.door.x);assert.equal(slot.z,plot.door.z+.075);assert.equal(slot.money,19);
});
