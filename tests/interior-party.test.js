import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createInteriorPartyTrail,partyCompanionIds} from '../game/interior-party.mjs';
import {makePlans,toWorld,toPlan} from '../prototypes/current/dist/lake-interior-3d/plans.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../prototypes/current/dist/home-study/plans.json',import.meta.url)));
const plans=makePlans(data.fish,data);
test('joined roster only, unique ids, registered models only',()=>{
 assert.deepEqual(partyCompanionIds(['hizuki','shirotae','shirotae','unknown','ainagi'],['shirotae','ainagi']),['shirotae','ainagi']);
 assert.deepEqual(partyCompanionIds(['hizuki'],['shirotae']),[]);
});
test('all actual room templates seed a distinct companion and support four party members on walkable floor',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const [x,z]=toWorld(plan,...plan.spawn),hero={x,z};
  const clear=({x,z})=>plan.clear(...toPlan(plan,x,z));
  const trail=createInteriorPartyTrail();
  trail.reset(hero,Math.PI,3,clear);
  const points=[hero,...Array.from({length:3},(_,i)=>trail.position(i+1))];
  assert.ok(points.every(p=>p&&clear(p)),id+' floor');
  for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(points[i].x-points[j].x,points[i].z-points[j].z)>.45,id+' separated');
 }
});
test('trail follows walked route with turns and resets instead of crossing walls on teleport',()=>{
 const clear=p=>p.x>=0&&p.x<=5&&p.z>=0&&p.z<=5&&!(p.x>1&&p.x<4&&p.z<2);
 const t=createInteriorPartyTrail();t.reset({x:.5,z:3},Math.PI,3,clear);
 for(let x=.5;x<4.5;x+=.1)t.push({x,z:3});
 for(let z=3;z>1;z-=.1)t.push({x:4.5,z});
 assert.ok(clear(t.position(1)));assert.ok(clear(t.position(2)));assert.ok(clear(t.position(3)));
 t.reset({x:.5,z:1},Math.PI,3,clear);
 assert.ok([1,2,3].every(i=>clear(t.position(i))));
});
