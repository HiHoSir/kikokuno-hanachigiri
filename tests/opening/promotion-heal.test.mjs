import assert from 'node:assert/strict';
import {test} from 'node:test';
import {MAX_HEART,heartToAdvance,settleBattleGrowth} from '../../game/hero-growth.mjs';
const wounded=Object.freeze({hp:14,mp:2,items:1});
test('promotion fills both stats to their new, higher maxima and preserves items',()=>{
 const first=settleBattleGrowth(24,'frog','win',wounded);
 assert.deepEqual(first.reward,{gain:8,total:32,promotedTo:2});
 assert.deepEqual(first.vitals,{hp:48,mp:17,items:1});
 const third=settleBattleGrowth(heartToAdvance(1)+heartToAdvance(2)-1,'mouse','win',wounded);
 assert.equal(third.reward.promotedTo,3);
 assert.deepEqual(third.vitals,{hp:54,mp:19,items:1});
});
test('ordinary victory, fleeing and a win at maximum rank do not restore spent stats',()=>{
 for(const [heart,enemy,outcome] of [[0,'frog','win'],[24,'frog','flee'],[MAX_HEART,'crab','win']]){
  const result=settleBattleGrowth(heart,enemy,outcome,wounded);
  assert.equal(result.reward.promotedTo,null);
  assert.deepEqual(result.vitals,wounded);
 }
});
