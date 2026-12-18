import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LAKE_PLOTS} from '../../game/lakeside.mjs';
import {makePlans,relativeArea,toWorld,toPlan} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import { readFileSync } from 'node:fs';
const plans=makePlans(JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8')).fish);
test('indoor floor area follows the same rank as the village exteriors',()=>{
 const outdoor=[...LAKE_PLOTS].sort((a,b)=>b.w*b.d-a.w*a.d).map(p=>p.id);
 const inside=Object.keys(plans).sort((a,b)=>relativeArea(plans[b])-relativeArea(plans[a]));
 assert.deepEqual(outdoor,['inn','tea','home']);assert.deepEqual(inside,outdoor);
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
