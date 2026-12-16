import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VALLEY_EXIT,EXIT_PATH} from '../../game/valley-trail.mjs';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {canWalk,terrain} from '../../game/world.mjs';
test('the exit branches from the near side of the mirror along walkable ground',()=>{
 const opts={story:true,state:'helped',tea:'examined'};
 for(const [x,z] of EXIT_PATH.slice(0,5)){assert.ok(canWalk(x,z));assert.equal(terrain(x,z).type,'path');}
 assert.equal(resolveValleyInteraction(VALLEY_EXIT,opts)?.id,'valley-exit');
 assert.equal(resolveValleyInteraction({x:-8.45,z:15.35},opts)?.id,'mirror');
 assert.notEqual(resolveValleyInteraction({x:VALLEY_EXIT.x+1.5,z:VALLEY_EXIT.z},opts)?.id,'valley-exit');
 assert.notEqual(resolveValleyInteraction(VALLEY_EXIT,{...opts,story:false})?.id,'valley-exit');
});
