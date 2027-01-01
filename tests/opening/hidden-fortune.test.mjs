import test from 'node:test';
import assert from 'node:assert/strict';
import {hiddenFortune,fortunateCriticalChance,fortunateDropMultiplier} from '../../game/hidden-fortune.mjs';
test('fortune grows quietly from rank and unique bond decisions, never repeatable kills',()=>{
 const initial=hiddenFortune({level:1});
 assert.deepEqual(initial,{luck:0,virtue:0});
 const state={level:20,gateStory:'helped',mizuchiResolved:true,earthResolved:true,windFlags:16,handled:['forest-contract','kyubi-shell-reunion']};
 const result=hiddenFortune(state);
 assert.ok(result.luck>0&&result.luck<1);assert.ok(result.virtue>0&&result.virtue<=1);
 assert.deepEqual(hiddenFortune({...state,handled:[...state.handled,...state.handled,'random-kill','random-kill']}),result);
});
test('bonuses remain capped and preserve gear/guaranteed-drop behavior',()=>{
 const max={luck:1,virtue:1};
 assert.equal(fortunateCriticalChance(undefined,{luck:0,virtue:0}),.025);
 assert.equal(fortunateCriticalChance(.04,max),.055);
 assert.equal(fortunateDropMultiplier(1,max),1.15);
 assert.equal(fortunateDropMultiplier(1.2,max),1.2*1.15);
});
