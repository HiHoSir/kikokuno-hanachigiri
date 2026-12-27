import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LAKE_PLOTS} from '../../game/lakeside.mjs';
import {makePlans,relativeArea,toWorld,toPlan} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import { readFileSync } from 'node:fs';
const plans=makePlans(JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8')).fish);
test('indoor floor area follows the same rank as the village exteriors',()=>{
 const outdoor=[...LAKE_PLOTS].sort((a,b)=>b.w*b.d-a.w*a.d).map(p=>p.id);
 const inside=Object.keys(plans).filter(id=>outdoor.includes(id)).sort((a,b)=>relativeArea(plans[b])-relativeArea(plans[a]));
 assert.deepEqual(outdoor,['inn','tea','gear','home']);assert.deepEqual(inside,outdoor);
});
test('every original room function remains reachable from its portal',()=>{
 for(const plan of Object.values(plans)){
  assert.ok(plan.clear(...plan.spawn),plan.id);
  for(const [label,x,z] of plan.targets){
   assert.ok(plan.clear(x,z),label);
   assert.ok(plan.path(...plan.spawn,x,z).length,label);
   const back=toPlan(plan,...toWorld(plan,x,z));
   assert.ok(Math.hypot(back[0]-x,back[1]-z)<1e-6);
  }
 }
});
test('the guest room, tea platform and house step have real elevation',()=>{
 assert.ok(plans.inn.level(390,347)>plans.inn.level(...plans.inn.spawn));
 assert.ok(plans.tea.level(305,150)>plans.tea.level(...plans.tea.spawn));
 assert.ok(plans.home.level(245,110)>plans.home.level(...plans.home.spawn));
});

test('staff image stands upright at its original foot anchor without disabling world depth', async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {staffBillboard}=await import('../../prototypes/current/dist/lake-interior-3d/scene.mjs');
 const yaw=.245, elevation=Math.atan2(16,18), offset=.083;
 const map=new T.Texture(), mesh=staffBillboard(map,yaw,elevation);
 const plane=mesh.geometry.attributes.position;
 assert.equal(mesh.material.map,map);
 assert.equal(mesh.material.depthTest,true);
 assert.equal(mesh.material.depthWrite,true);
 assert.ok(mesh.material.alphaTest>0);
 mesh.updateMatrixWorld();
 const ul=new T.Vector3().fromBufferAttribute(plane,0).applyMatrix4(mesh.matrixWorld);
 const ll=new T.Vector3().fromBufferAttribute(plane,2).applyMatrix4(mesh.matrixWorld);
 const height=ul.y-ll.y;
 assert.ok(Math.abs(ul.z-ll.z)<1e-6&&Math.abs(ul.x-ll.x)<1e-6,'head must not lean into the back wall');
 assert.ok(Math.abs(ll.y+height*offset)<1e-6,'foot anchor must remain on the floor');
 assert.ok(Math.abs(height*Math.cos(elevation)-2.07)<1e-6,'keep original apparent sprite height');
});
