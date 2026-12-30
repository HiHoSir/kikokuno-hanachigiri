import test from 'node:test';
import assert from 'node:assert/strict';
import {terrain,grid,origin,floorAt,walkable,stepLake} from '../../game/lakeside.mjs';
import {FAR_PIER,farDockHalfWidth,farDockHeight,farPath,FAR_EXIT,FAR_LOOK} from '../../game/lake-voyage.mjs';
function actualBed(x,z,cell){
 const [ox,oz]=origin,a=ox+Math.floor((x-ox)/cell)*cell,b=oz+Math.floor((z-oz)/cell)*cell;
 const u=(x-a)/cell,v=(z-b)/cell,A=terrain(a,b).y,C=terrain(a+cell,b+cell).y;
 return u>=v?A*(1-u)+terrain(a+cell,b).y*(u-v)+C*v:A*(1-v)+terrain(a,b+cell).y*(v-u)+C*u;
}
test('far pier boards and flared landing stay above the actual terrain triangles across their full width',()=>{
 for(const soft of [true,false])for(let x=FAR_PIER.start+.05;x<=FAR_PIER.end;x+=.09){
  for(let dz=-farDockHalfWidth(x)+.025;dz<farDockHalfWidth(x)-.025;dz+=.09){
   const z=FAR_PIER.z+dz,bed=actualBed(x,z,grid(soft)),deck=farDockHeight(x);
   assert(bed<=deck-.025,JSON.stringify({soft,x,z,bed,deck}));
  }
 }
});
test('the restored landing connects the deck to the real dry shore at the center and both sides',()=>{
 for(const soft of [true,false])for(const side of [-1,0,1]){
  const z=FAR_PIER.z+side*1.3;
  let before=floorAt(27.17,z,grid(soft));
  for(let x=27.22;x<31;x+=.05){
   const y=floorAt(x,z,grid(soft));
   assert(Math.abs(y-before)<.18,JSON.stringify({soft,x,z,y,before}));
   assert(y>1.04,'dry landing');assert(walkable(x,z,.16,true));
   before=y;
  }
  const p={x:27.17,z};assert(stepLake(p,1,0,3.5,undefined,true)>3.49);
 }
});
test('exposed steep creek banks are not walkable; gentle off-road exploration remains open',()=>{
 for(const restored of [false,true]){
  for(const [x,z] of [[-18.5,-9.71],[-19,-9.21]])assert.equal(walkable(x,z,.16,restored),false,JSON.stringify({x,z,restored}));
  for(const [x,z] of [[-16.5,-6],[-19.5,-3.25],[-11,-5.5]])assert(walkable(x,z,.16,restored),JSON.stringify({x,z,restored}));
 }
});
test('real dock and terrain meshes have no buried planks at the reported camera location',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene();
  const stage=buildLakeside(scene,soft,true,false);
  const ground=scene.children.filter(o=>o.userData.surface===true);
  const dock=[scene.getObjectByName('lake-far-pier'),scene.getObjectByName('lake-far-pier-flare')];
  scene.updateMatrixWorld(true);
  for(const [x,z] of [[26.76,-31.72],[26.88,-31.96],[26.76,-29.08],[25.38,-31.18]]){
   const ray=new T.Raycaster(new T.Vector3(x,12,z),new T.Vector3(0,-1,0));
   const bed=ray.intersectObjects(ground,false)[0],board=ray.intersectObjects(dock,false)[0];
   assert.ok(bed&&board,JSON.stringify({soft,x,z}));
   assert.ok(board.point.y-bed.point.y>.025,JSON.stringify({soft,x,z,bed:bed.point.y,board:board.point.y}));
   assert.ok(Math.abs(board.point.y-stage.height(x,z))<.02);
  }
 }
});
test('the hillside next to the widened pier blends into natural terrain without a narrow upright seam',()=>{
 let max=0;
 for(let x=24;x<27.4;x+=.1)for(let z=-35;z<-32;z+=.1){
  const dx=(terrain(x+.1,z).y-terrain(x-.1,z).y)/.2,dz=(terrain(x,z+.1).y-terrain(x,z-.1).y)/.2;
  max=Math.max(max,Math.hypot(dx,dz));
 }
 assert(max<3.9,'near-pier shoulder grade '+max);
});
test('an old suspension on a newly blocked steep creek bank resumes nearby with the same progress',async()=>{
 const {loadSuspend,SUSPEND_KEY}=await import('../../game/suspend.mjs');
 const {checkpoint}=await import('../../tools/party-qa-fixtures.mjs');
 const p={x:-18.5,z:-9.71},old={version:1,...checkpoint('lake',p,2)};
 const restored=loadSuspend({getItem:k=>k===SUSPEND_KEY?JSON.stringify(old):null});
 assert(restored);
 assert(walkable(restored.x,restored.z,.16,true));
 assert(Math.hypot(restored.x-p.x,restored.z-p.z)<2.5);
 assert.deepEqual(restored.combatVitals,old.combatVitals);
 assert.equal(restored.windFlags,old.windFlags);
});
