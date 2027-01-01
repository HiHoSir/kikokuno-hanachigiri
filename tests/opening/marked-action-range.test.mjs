import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveValleyInteraction,valleyMarkers} from '../../game/valley-interaction.mjs';
import {TEA} from '../../game/valley-tea.mjs';
import {fieldInteraction,FIELD_OVERLOOK} from '../../game/northeast-field.mjs';
import {lakeAction,OBSERVE} from '../../game/lakeside.mjs';
import {earthAction,CLAY_WORKSITE,EARTH_WORLD_CRACK} from '../../game/earth-journey.mjs';
import {shrineAction,SHRINE_GATES} from '../../game/tenyo-sanctum.mjs';
import {islandAction,ISLAND_LANDMARKS} from '../../game/hanagasumino-return.mjs';

test('a nearby mirror marker is actionable from all directions',()=>{
 const p={x:-6.54,z:15.20},opts={story:true,state:'helped',tea:'examined'};
 assert.ok(valleyMarkers(p,opts).includes('mirror'));
 assert.equal(resolveValleyInteraction(p,{...opts,face:[-1,0]})?.id,'mirror');
 assert.equal(resolveValleyInteraction(p,{...opts,face:[1,0]})?.id,'mirror');
});
test('invited tea can be selected from the front before the old narrow seat position',()=>{
 const p={x:8.1,z:TEA.z+1.4},opts={story:true,state:'helped',tea:'invited'};
 assert.ok(valleyMarkers(p,opts).includes('tea'));
 assert.equal(resolveValleyInteraction(p,{...opts,face:[0,-1]})?.id,'tea');
 assert.equal(resolveValleyInteraction(p,{...opts,face:[0,1]})?.id,'tea');
 assert.notEqual(resolveValleyInteraction(p,{...opts,face:[0,-1],tea:'ready'})?.id,'tea');
});
test('ordinary outdoor marker classes accept their shown radius without requiring a facing cone',()=>{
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
  assert.equal(action(p,[0,1])?.id,id,id);
  assert.notEqual(action({x:p.x,z:p.z+.25},[0,-1])?.id,id,id);
 }
});


import {markedReach,preciseMarkedReach,unobstructedInteraction} from '../../game/interaction-range.mjs';
import {fieldLootTarget,roomLootTarget} from '../../game/exploration-loot.mjs';
import {LOOT} from '../../game/loot-locations.mjs';
import {CLAY_CACHES} from '../../game/earth-journey.mjs';
import {FOREST_CACHES} from '../../game/forest-dungeon-layout.mjs';
import {windAction} from '../../game/wind-field.mjs';
import {buildObstacleIndex} from '../../game/walk-obstacles.mjs';
import {innerPortBoardable,innerShoreBoardable,INNER_PORTS} from '../../game/inner-sea-route.mjs';
test('back-facing normal cursor can be used, but a wall in the new line of reach blocks it',()=>{
 const p={x:0,z:0},target={x:2,z:0};
 assert.equal(markedReach(p,target,2.35,[-1,0]),true);
 const walls=buildObstacleIndex([{x:1,z:0,rx:.2,rz:1.4}]);
 const clear=(a,b)=>unobstructedInteraction(a,b,walls);
 assert.equal(markedReach(p,target,2.35,[-1,0],2.35,target,clear),false);
 assert.equal(preciseMarkedReach(p,target,2.35,[-1,0]),false);
});
test('equipment, treasure and collectible target checks remain precise',()=>{
 const c=CLAY_CACHES[0],p={x:c.x,z:c.z+1.55};
 assert.equal(earthAction('clay',p,false,[0,1])?.id===c.id,false);
 const cache=FOREST_CACHES[0];
 assert.notEqual(windAction({x:cache.x,z:cache.z+cache.r*.9},[0,1],'forest-dungeon')?.id,cache.id);
 const l=LOOT['foothill-stone'], q={x:l.x,z:l.z+1};
 assert.equal(fieldLootTarget('field',q,[0,-1])?.id,'foothill-stone');
 assert.notEqual(fieldLootTarget('field',q,[0,1])?.id,'foothill-stone');
});
test('ship markers use a broader safe boarding circle without exceeding the actual reachable path',()=>{
 const port={id:'shore',board:{x:0,z:0}},dry=()=>true;
 assert.ok(innerShoreBoardable(port,{x:1.65,z:0},dry));
 assert.ok(!innerShoreBoardable(port,{x:2.05,z:0},dry));
 assert.ok(!innerShoreBoardable(port,{x:1.65,z:0},q=>q.x<.6||q.x>1.2));
 const q=INNER_PORTS.wind.board;
 assert.ok(innerPortBoardable(INNER_PORTS.wind,{x:q.x-2,z:q.z},dry));
 assert.ok(!innerPortBoardable(INNER_PORTS.wind,{x:q.x-2,z:q.z},p=>p.x<q.x-1.5||p.x>q.x-.6));
});

test('both actual sea piers allow boarding from a safe offset, not from the water beside the pier',async()=>{
 const {innerSeaFootWalkable}=await import('../../game/wind-field-model.mjs');
 for(const [id,port] of Object.entries(INNER_PORTS)){
  const p={x:port.board.x+(id==='wind'?-2:2),z:port.board.z};
  assert.ok(innerSeaFootWalkable(p),id);
  assert.ok(innerPortBoardable(port,p,innerSeaFootWalkable),id);
  const water={x:port.board.x,z:port.board.z+2.5};
  assert.ok(!innerPortBoardable(port,water,innerSeaFootWalkable),id);
 }
});

test('boarding approach survives the exact connected renderer obstacle index and hull geometry',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 const {buildConnectedWind}=await import('../../game/wind-field-scene.mjs');
 const {innerSeaFootWalkable,innerSeaTerrain,toContinuousWorld}=await import('../../game/wind-field-model.mjs');
 const {innerHullClear,innerShoreAt}=await import('../../game/inner-sea-route.mjs');
 const scene=new T.Scene(),west=buildOverland(scene,true,true,false,true);west.setResolved(true);
 const stage=buildConnectedWind(scene,true,null,west);
 const coast=innerShoreAt({x:162,z:125,yaw:0},innerSeaTerrain,innerSeaFootWalkable,2);
 for(const port of [...Object.values(INNER_PORTS),coast]){
  const p=port.id==='shore'?{x:port.board.x-1.5,z:port.board.z+.4}:{x:port.board.x+(port.id==='wind'?-2.2:2.2),z:port.board.z},hero=toContinuousWorld(p);
  assert.ok(innerHullClear(port.berth,innerSeaTerrain,2),port.id);
  assert.ok(innerPortBoardable(port,p,q=>{const w=toContinuousWorld(q);return innerSeaFootWalkable(q)&&!stage.obstacles.blocks(hero.x,hero.z,w.x,w.z,.12);}),port.id);
 }
});

test('the final forest instrument shrine-object entry retains the precise interaction cone',async()=>{
 const {WIND_MARKERS}=await import('../../game/wind-field.mjs');
 const {FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG,FOREST_ANGER_FLAG,FOREST_WOODCUTTER_FLAG,FOREST_BOUNDARY_FLAG}=await import('../../game/forest-dungeon-story.mjs');
 const t=WIND_MARKERS.find(q=>q.id==='forest-sacred-observe'),p={x:t.x,z:t.z+.8};
 const signed=[...FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG,FOREST_ANGER_FLAG,FOREST_WOODCUTTER_FLAG,FOREST_BOUNDARY_FLAG];
 assert.equal(windAction(p,[0,-1],'forest-sanctum',signed)?.id,t.id);
 assert.notEqual(windAction(p,[0,1],'forest-sanctum',signed)?.id,t.id);
 assert.equal(windAction(p,[0,1],'forest-sanctum',[])?.id,t.id);
});

test('room item fixture keeps its exact direction while an ordinary nearby object can be inspected',async()=>{
 const {roomTarget}=await import('../../game/runtime/lake-interior-3d/residents.mjs');
 const plan={id:'home',scale:.02,clear:()=>true,level:()=>0,props:[['plainChest',20,20,20,20,0]],targets:[['タンス',30,30,'物入れ。']]},p={x:0,z:30};
 assert.equal(roomLootTarget(plan,p,Math.PI/2)?.lootId,'fish-chest');
 assert.equal(roomLootTarget(plan,p,-Math.PI/2),null);
 assert.equal(roomTarget(plan,p,[],-Math.PI/2,new Set(['タンス'])),null);
 assert.equal(roomTarget(plan,p,[],-Math.PI/2)?.title,'タンス');
});

test('the existing 土鈴の里 pottery conversation still works beside the authored narrow shed pillar',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildEarthScene}=await import('../../game/earth-scene.mjs');
 const {unobstructedInteraction}=await import('../../game/interaction-range.mjs');
 const stage=buildEarthScene(new T.Scene(),'earth',true),p={x:1.7,z:-3.75};
 const clear=(a,b)=>unobstructedInteraction(a,b,stage.obstacles);
 assert.equal(earthAction('earth',p,false,[0,-1],[],clear)?.id,'potter');
 // A newly expanded interaction must not reach a blocked NPC at its outer radius.
 assert.equal(earthAction('earth',{x:2.55,z:-6.15},false,[0,1],[],()=>false),null);
});
