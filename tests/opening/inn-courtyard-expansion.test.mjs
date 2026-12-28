import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {readFileSync} from 'node:fs';
import {makePlans,roomExitKey,toWorld} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {roomArrival} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
import {buildInterior} from '../../prototypes/current/dist/lake-interior-3d/scene.mjs';
import {rooms,gardens,entry,pond,pondOutline,clear} from '../../prototypes/current/dist/inn-study/layout.mjs';
const data=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8'));
const plan=makePlans(data.fish,data).inn;
test('approved larger inn keeps connected court, guest rooms, entrance and service',()=>{
 assert.ok(gardens[1][3]*plan.scale>=2.5);
 assert.ok(rooms.every(r=>r.h*plan.scale>=3.35));
 assert.ok(plan.bounds[3]*plan.scale>=7.75);
 for(const [name,x,z] of [...plan.targets,['中庭',610,550]]){
  assert.ok(clear(x,z),name);
  assert.ok(plan.path(...plan.spawn,x,z).length,name+' outward');
  assert.ok(plan.path(x,z,...plan.spawn).length,name+' return');
 }
 assert.ok(!clear(...pond.slice(0,2)));
 const [L,R,z]=plan.exit,x=(L+R)/2;
 assert.ok(clear(x,z-5));assert.equal(roomExitKey(plan,{x,z:z-5},{x,z:z+4}),'primary');
});
test('old save in enlarged water is recovered near the garden without affecting existing safe room save',()=>{
 const old={id:'inn',x:560,z:550,heading:0};
 assert.equal(clear(old.x,old.z),false);
 const p=roomArrival(plan,{bridge:{interior:old}});
 assert.ok(clear(...p));assert.ok(Math.hypot(p[0]-old.x,p[1]-old.z)<80);
 assert.deepEqual(roomArrival(plan,{bridge:{interior:{id:'inn',x:392,z:347,heading:0}}}),[392,347]);
});
test('three koi remain submerged, animate, and share the existing pond water surface',()=>{
 const scene=new T.Scene();const stage=buildInterior(scene,plan);
 const water=scene.getObjectByName('room-shared-pool');
 const box=new T.Box3().setFromObject(water);
 assert.ok(box.max.x-box.min.x>=2.5);assert.ok(box.max.z-box.min.z>=1.2);
 const fish=[0,1,2].map(i=>scene.getObjectByName('room-pond-koi-'+i));
 assert.ok(fish.every(Boolean));
 const first=[];
 for(let t=0;t<80;t+=.67){stage.update(t);scene.updateMatrixWorld(true);
  for(const [i,f] of fish.entries()){
   const b=new T.Box3().setFromObject(f);
   assert.ok(b.min.x>=box.min.x&&b.max.x<=box.max.x&&b.min.z>=box.min.z&&b.max.z<=box.max.z);
   assert.ok(b.max.y<box.min.y-.008&&b.min.y>-.45);
   for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])assert.ok(new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0)).intersectObject(water).length,"fish remains inside actual water contour");
   if(t===0)first[i]=f.position.clone();
  }
 }
 assert.ok(fish.every((f,i)=>f.position.distanceTo(first[i])>.03));
 assert.equal(water.material.userData.waterFamily,'sawane');
});
