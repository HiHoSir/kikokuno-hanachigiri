import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from '../../game/assets/three.mjs';
import {portraitCenterShift,applyWalkingLens} from '../../game/walking-camera.mjs';
import {lakesidePose} from '../../game/lakeside-view.mjs';
import {lookOverland,overlandBattleBasePose,OVERLAND_YAW} from '../../game/overland.mjs';
import {initialYaw} from '../../game/view.mjs';

const phone=390/844, fov=62;
const horizontal=(x,y,z)=>({eye:[x+.87,y+2.47,z+5.38],focus:[x+.87,y+1.03,z+5.38-9]});
function cameraFor(pose,aspect=phone,lens=fov){
 const camera=new PerspectiveCamera(lens,aspect,.09,160);
 camera.position.set(...pose.eye);camera.lookAt(...pose.focus);camera.updateMatrixWorld();return camera;
}
test('portrait composition is centered and identical when stationary or changing direction',()=>{
 const hero={x:0,z:0},pose=horizontal(0,0,0);
 const shifts=[-1,0,1].map(side=>{
  const cam=cameraFor(pose);
  const shift=portraitCenterShift(cam,pose,{...hero,side},.7,true);
  applyWalkingLens(cam,shift);
  assert.ok(Math.abs(new Vector3(0,.7,0).project(cam).x)<.02);
  return shift;
 });
 assert.equal(shifts[0],shifts[1]);assert.equal(shifts[1],shifts[2]);
});
test('the portrait crop centers the authored approach in the valley, lake and overland',()=>{
 const hero={x:-5.8,z:-29},ground=2;
 for(const pose of [horizontal(hero.x,ground,hero.z),lakesidePose(hero,()=>ground,phone,fov),lookOverland(hero,ground,phone)]){
  const cam=cameraFor(pose,phone,pose.fov??fov);
  applyWalkingLens(cam,portraitCenterShift(cam,pose,hero,ground+.7,true));
  assert.ok(Math.abs(new Vector3(hero.x,ground+.7,hero.z).project(cam).x)<.02);
 }
});
test('level walking translates the composition without changing the lens correction',()=>{
 const samples=[0,.3,-.3,0].map(x=>{
  const z=x*Math.sin(initialYaw),pose=horizontal(x,1,z);
  return portraitCenterShift(cameraFor(pose),pose,{x,z},1.7,true);
 });
 for(const shift of samples)assert.ok(Math.abs(shift-samples[0])<1e-10);
});
test('landscape, battle, cutscenes and other locked shots keep the authored frame',()=>{
 const pose=horizontal(0,0,0),hero={x:0,z:0};
 assert.equal(portraitCenterShift(cameraFor(pose,1.5),pose,hero,.7,true),0);
 assert.equal(portraitCenterShift(cameraFor(pose),pose,hero,.7,false),0);
});
test('lens offset shifts the projected subject without rotating, moving or zooming',()=>{
 const pose=horizontal(0,0,0),camera=cameraFor(pose);
 const q=new Vector3(-.4,1.25,0);
 const base=q.clone().project(camera),transform=camera.matrixWorld.toArray(),scale=camera.projectionMatrix.elements[0];
 applyWalkingLens(camera,.62);
 const shifted=q.clone().project(camera);
 assert.ok(Math.abs(shifted.x-base.x-.62)<1e-8);
 assert.ok(Math.abs(shifted.y-base.y)<1e-8);
 assert.equal(camera.projectionMatrix.elements[0],scale);
 assert.deepEqual(camera.matrixWorld.toArray(),transform);
 applyWalkingLens(camera,0);
 assert.ok(q.clone().project(camera).distanceTo(base)<1e-8);
});

test('wide field camera has an open sky ray and keeps the hero in the safe lower-middle frame',()=>{
 for(const aspect of [.46,2.16]){
  const hero={x:7.25,z:15.25},ground=2,pose=lookOverland(hero,ground,aspect);
  const cam=cameraFor(pose,aspect,pose.fov??(aspect<1?62:52));
  const top=new Vector3(0,1,.5).unproject(cam).sub(cam.position).normalize();
  const anchor=new Vector3(hero.x,ground+.7,hero.z).project(cam);
  assert.ok(top.y>Math.sin(10*Math.PI/180),'top rays must look up so sky can be seen');
  assert.ok(anchor.y<-.25&&anchor.y>-.65,'hero remains in the lower middle, away from bottom controls');
 }
});

test('broad field actor is 1.3–1.6 times taller while the approved battle base is unchanged',()=>{
 for(const aspect of [.46,2.16]){
  const hero={x:7.25,z:15.25},ground=2,portrait=aspect<.82;
  const u=Math.sin(OVERLAND_YAW),v=-Math.cos(OVERLAND_YAW),d=portrait?19:20,H=portrait?17.2:18;
  const eye=[hero.x-u*d,ground+H,hero.z-v*d],pitch=(portrait?22:24)*Math.PI/180;
  const old={eye,focus:[eye[0]+u*30,eye[1]-Math.tan(pitch)*30,eye[2]+v*30],fov:portrait?74:70};
  assert.deepEqual(overlandBattleBasePose(hero,ground,aspect),old);
  const next=lookOverland(hero,ground,aspect);
  const projectedHeight=pose=>{
   const cam=cameraFor(pose,aspect,pose.fov);
   return new Vector3(hero.x,ground+1.58,hero.z).project(cam).y-new Vector3(hero.x,ground,hero.z).project(cam).y;
  };
  const ratio=projectedHeight(next)/projectedHeight(old);
  assert.ok(ratio>=1.3&&ratio<=1.6, 'hero projected height ratio '+ratio);
  assert.ok(Math.hypot(next.eye[0]-hero.x,next.eye[2]-hero.z)<d);
 }
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(app,/if\(zone==='world'\)pose=\(skirmish\?overlandBattleBasePose:lookOverland\)\(hero,ground,cam.aspect\)/);
});
