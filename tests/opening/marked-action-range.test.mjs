import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveValleyInteraction,valleyMarkers} from '../../game/valley-interaction.mjs';
import {TEA} from '../../game/valley-tea.mjs';
import {fieldInteraction,FIELD_OVERLOOK} from '../../game/northeast-field.mjs';
import {lakeAction,OBSERVE} from '../../game/lakeside.mjs';
import {earthAction,CLAY_WORKSITE,EARTH_WORLD_CRACK} from '../../game/earth-journey.mjs';
import {shrineAction,SHRINE_GATES} from '../../game/tenyo-sanctum.mjs';
import {islandAction,ISLAND_LANDMARKS} from '../../game/hanagasumino-return.mjs';

test('a nearby mirror marker is actionable while facing the shrine, not while facing away',()=>{
 const p={x:-6.54,z:15.20},opts={story:true,state:'helped',tea:'examined'};
 assert.ok(valleyMarkers(p,opts).includes('mirror'));
 assert.equal(resolveValleyInteraction(p,{...opts,face:[-1,0]})?.id,'mirror');
 assert.notEqual(resolveValleyInteraction(p,{...opts,face:[1,0]})?.id,'mirror');
});
test('invited tea can be selected from the front before the old narrow seat position',()=>{
 const p={x:8.1,z:TEA.z+1.4},opts={story:true,state:'helped',tea:'invited'};
 assert.ok(valleyMarkers(p,opts).includes('tea'));
 assert.equal(resolveValleyInteraction(p,{...opts,face:[0,-1]})?.id,'tea');
 assert.notEqual(resolveValleyInteraction(p,{...opts,face:[0,1]})?.id,'tea');
 assert.notEqual(resolveValleyInteraction(p,{...opts,face:[0,-1],tea:'ready'})?.id,'tea');
});
test('all existing outdoor marker classes accept their shown radius when facing',()=>{
 for(const [a,r,action,id] of [
  [FIELD_OVERLOOK,2.5,(p,f)=>fieldInteraction(p,f),'overlook'],
  [OBSERVE,2.35,(p,f)=>lakeAction(p,false,undefined,false,f),'upstream'],
  [CLAY_WORKSITE,2.55,(p,f)=>earthAction('clay',p,false,f),'clay-worksite'],
  [EARTH_WORLD_CRACK,4,(p,f)=>earthAction('world',p,false,f),'earth-crack'],
  [SHRINE_GATES[0],2.35,(p,f)=>shrineAction(p,f),'tenyo-mirror'],
  [ISLAND_LANDMARKS.shrine.at,2.35,(p,f)=>islandAction(p,f),'island-mirror']
 ]){
  const p={x:a.x??0,z:a.z+r-.1};
  assert.equal(action(p,[0,-1])?.id,id,id);
  assert.notEqual(action(p,[0,1])?.id,id,id);
  assert.notEqual(action({x:p.x,z:p.z+.25},[0,-1])?.id,id,id);
 }
});
