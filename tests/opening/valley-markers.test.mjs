import {test} from 'node:test';
import assert from 'node:assert/strict';
import {valleyMarkers,resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {SLUICE} from '../../game/sluice.mjs';
import {TEA,TRAIL_STONE} from '../../game/valley-tea.mjs';
import {VALLEY_EXIT} from '../../game/valley-trail.mjs';

test('a discovery marker appears before interaction range, without extending that range',()=>{
 const p={x:-6.54,z:15.20},opts={story:true};
 assert.ok(valleyMarkers(p,opts).includes('mirror'));
 assert.notEqual(resolveValleyInteraction(p,opts)?.id,'mirror');
 assert.deepEqual(valleyMarkers({x:0,z:2},opts),[]);
});
test('the gate and the tea are only marked when usable by the story',()=>{
 const p={x:SLUICE.x-.31,z:SLUICE.z};
 assert.deepEqual(valleyMarkers(p,{story:true,state:'unmet'}),[]);
 for(const state of ['asked','helped'])assert.deepEqual(valleyMarkers(p,{story:true,state}),['gate']);
 assert.deepEqual(valleyMarkers(p,{story:false}),['gate']);
 assert.deepEqual(valleyMarkers(TEA,{story:true,state:'helped',tea:'invited'}),['tea']);
 assert.deepEqual(valleyMarkers(TEA,{story:true,state:'helped',tea:'heard'}),[]);
});
test('the entrance is marked, but a hidden clue remains unmarked even after the hint',()=>{
 const opts={story:true,state:'helped',tea:'heard'};
 const near={x:TRAIL_STONE.x+.5,z:TRAIL_STONE.z};
 assert.equal(resolveValleyInteraction(near,opts)?.id,'trail-stone');
 assert.deepEqual(valleyMarkers(near,opts),[]);
 assert.deepEqual(valleyMarkers(VALLEY_EXIT,opts),['exit']);
 assert.ok(!valleyMarkers(TEA,{...opts,tea:'invited',visible:false}).length);
});
