import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomSession,roomArrival} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
import {makePlans} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
const plans=makePlans(JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url))).fish);
test('standalone preview cannot enter a hosted room using a query alone',()=>{
 assert.equal(roomSession('?live=lake',null),null);
 assert.equal(roomSession('?live=lake',{room:'outside'}),null);
 assert.equal(roomSession('?v=interiorGreeting1',{room:'inn'}),null);
});
test('ordinary room entry uses the authored threshold; rescue starts in the reachable guest room even when loss is zero',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const live=roomSession('?live=lake',{room:id});
  assert.deepEqual(roomArrival(plan,live),plan.spawn);
  assert.ok(plan.clear(...roomArrival(plan,live)));
 }
 for(const rescueLoss of [0,7]){
  const session=roomSession('?live=lake',{room:'inn',rescueLoss});
  assert.equal(session.rescued,true);
  const p=roomArrival(plans.inn,session);
  assert.deepEqual(p,[392,347]);assert.ok(plans.inn.clear(...p));
  assert.ok(plans.inn.path(...p,...plans.inn.spawn).length);
 }
});
test('the main game uses the shared 3D preview renderer in live mode for all three doors',()=>{
 const host=readFileSync(new URL('../../game/lake-rooms.mjs',import.meta.url),'utf8');
 assert.match(host,/lake-interior-3d\//);
 assert.doesNotMatch(host,/inn-study\/|tea-study\/|home-study\//);
});
