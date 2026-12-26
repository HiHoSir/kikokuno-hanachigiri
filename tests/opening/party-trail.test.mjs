import test from 'node:test';
import assert from 'node:assert/strict';
import {createPartyTrail} from '../../game/party-trail.mjs';
test('follower traverses actual path, not straight through bend',()=>{
 const trail=createPartyTrail(1);trail.reset({x:0,z:0});
 for(let i=1;i<=20;i++)trail.push({x:i/10,z:0});
 assert.ok(Math.abs(trail.position(1).x-1)<.00001);
 for(let i=1;i<=5;i++)trail.push({x:2,z:i/10});
 const p=trail.position(1);assert.ok(p.x>1.4&&p.x<1.6&&Math.abs(p.z)<.00001);
 for(let i=6;i<=20;i++)trail.push({x:2,z:i/10});
 assert.ok(Math.abs(trail.position(1).z-1)<.00001);
});
test('idle does not move and resetting map erases old positions',()=>{
 const t=createPartyTrail(1);t.reset({x:12,z:5});t.push({x:12,z:6});const a=t.position(1);t.push({x:12,z:6});assert.deepEqual(t.position(1),a);
 t.reset({x:-4,z:-6});assert.deepEqual(t.position(1),{x:-4,z:-6});
});
