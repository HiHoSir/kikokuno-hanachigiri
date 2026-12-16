import {test} from 'node:test';import assert from 'node:assert/strict';
import {fringe,FRINGE_EDGES as b} from '../../game/fringe.mjs';
import {terrain,canWalk} from '../../game/world.mjs';
test('the distant valley is aligned at all four authored seams and never expands walkability',()=>{
 for(const [x,z] of [[b.w,0],[b.e,0],[1,b.n],[1,b.s]])assert.equal(fringe(x,z),terrain(x,z).y);
 for(const [x,z] of [[-48,-12],[40,27],[30,-51],[0,48]])assert.ok(Number.isFinite(fringe(x,z))&&!canWalk(x,z));
});
