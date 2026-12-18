import assert from 'node:assert/strict';
import {test} from 'node:test';
import {PerspectiveCamera,Vector3} from '../../game/assets/three.mjs';
import {createWalkingCamera,applyWalkingLens} from '../../game/walking-camera.mjs';

const advance=(controller,state,n=30)=>{let shift;for(let i=0;i<n;i++)shift=controller({...state,dt:1/60});return shift;};
const phone={aspect:390/844,active:true,baseX:-.73};

test('walking left or right gives most of a narrow screen to the path ahead',()=>{
 for(const baseX of [-.73,0,.48])for(const side of [-1,1]){
  const shift=advance(createWalkingCamera(),{...phone,baseX,side}),heroX=baseX+shift;
  assert.ok((-side*heroX)>.28 && (-side*heroX)<.48,`${baseX} ${side} gives ${heroX}`);
 }
});
test('framing eases on reversal and settles when movement stops',()=>{
 const frame=createWalkingCamera();
 const left=advance(frame,{...phone,side:-1}),next=advance(frame,{...phone,side:1},1);
 assert.ok(next<left&&next>.34,'one frame should not jump to the opposite side');
 assert.ok(phone.baseX+advance(frame,{...phone,side:1})<-.28);
 assert.equal(advance(frame,{...phone,side:0},140),0);
});
test('landscape, battle, cutscenes and other locked shots keep the authored frame',()=>{
 const frame=createWalkingCamera();
 assert.equal(advance(frame,{...phone,aspect:1.5,side:-1}),0);
 advance(frame,{...phone,side:-1});
 assert.equal(advance(frame,{...phone,active:false,side:-1},1),0);
 assert.equal(advance(frame,{...phone,side:0},1),0);
});
test('lens offset shifts the projected subject without rotating, moving or zooming',()=>{
 const camera=new PerspectiveCamera(62,390/844,.09,160);
 camera.position.set(0,1,4);camera.lookAt(0,1,0);camera.updateMatrixWorld();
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
