import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlans,crossedRoomExit} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
const plans=makePlans(JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url))).fish);
for(const plan of Object.values(plans)){
 test(plan.id+' exit sits on the reachable outer threshold without firing at spawn',()=>{
  const [left,right,line]=plan.exit;
  const [sx,sz]=plan.spawn,x=(left+right)*.5;
  assert.ok(sz<line);
  assert.ok(plan.clear(x,line+.6));
  assert.ok(plan.path(sx,sz,x,line+.6).length);
  assert.ok(crossedRoomExit(plan,{x,z:line-1},{x,z:line+.3}));
  assert.ok(!crossedRoomExit(plan,{x,z:line+.3},{x,z:line-1}));
  assert.ok(!crossedRoomExit(plan,{x,z:line-.1},{x,z:line-.1}));
  assert.ok(!crossedRoomExit(plan,{x:left-1,z:line-.4},{x:left-1,z:line+.4}));
  assert.ok(!crossedRoomExit(plan,{x:sx,z:sz},{x:sx,z:sz}));
  const p={x,y:line-3};plan.move(p,0,4);
  assert.ok(crossedRoomExit(plan,{x,z:line-3},{x:p.x,z:p.y}));
 });
}
