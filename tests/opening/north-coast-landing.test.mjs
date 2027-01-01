import test from 'node:test';
import assert from 'node:assert/strict';
import {innerHullClear,innerShoreAt,innerShoreBoardable,steerInner} from '../../game/inner-sea-route.mjs';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld,toWindAtlas,continuousWalkable,walkContinuous} from '../../game/wind-field-model.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';

const land=(berth)=>innerShoreAt(berth,innerSeaTerrain,innerSeaFootWalkable);
const coasts=[{x:48,z:115.8,yaw:0},{x:54,z:113.9,yaw:0},{x:82,z:114.25,yaw:Math.PI*7/8},{x:94,z:116.9,yaw:0},{x:96,z:118,yaw:0},{x:162,z:125,yaw:0}];
test('the existing sandy north mainland shoreline allows naturally approached landings after acquiring the boat',()=>{
 for(const berth of coasts){
  assert(innerHullClear(berth,innerSeaTerrain),JSON.stringify(berth));
  const port=land(berth);assert(port,'no landing on the real low northern coast '+JSON.stringify(berth));
  const start=toContinuousWorld(port.board),p={...start};
  assert(!continuousWalkable(start.x,start.z,.16,true,true,false),'coastal expansion must remain gated by the acquired vessel');
  assert(innerSeaFootWalkable(port.board));
  const [dx,dz]=port.forward;
  assert(walkContinuous(p,dx,dz,1.2,null,true,true,true)>1.19);
  assert(walkContinuous(p,-dx,-dz,1.2,null,true,true,true)>1.19);
  assert(innerShoreBoardable(port,toWindAtlas(p),innerSeaFootWalkable));
  const vessel={...port.berth};
  assert(steerInner(vessel,0,-1,1.5,innerSeaTerrain)>1.4,'the hull must be able to steer away after reboarding');
 }
});
test('saves on the northern mainland beach resume at the same real foot and mooring positions',()=>{
 const port=land(coasts[0]);assert(port);
 const start={...checkpoint('world',toContinuousWorld(port.board),2),innerVesselDock:'shore',innerMooring:{berth:port.berth,board:port.board},windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']};
 const storageMap=new Map(),storage={getItem:k=>storageMap.get(k),setItem:(k,v)=>storageMap.set(k,v)};
 assert(writeSuspend(storage,start));const result=loadSuspend(storage);assert(result);assert.equal(result.x,start.x);assert.equal(result.z,start.z);assert.deepEqual(result.innerMooring,start.innerMooring);
});
test('the actual north coast does not grant landing through the steep mountain or deep water',()=>{
 assert.equal(land({x:114,z:124.3,yaw:0}),null,'steep coastal mountain');
 assert(!innerSeaFootWalkable({x:114,z:129.6}));
 assert(!innerHullClear({x:94,z:90,yaw:0},innerSeaTerrain),'open sea beyond small vessel range');
});
test('the same terrain rule opens unmarked west and southeast banks, not only the reported northern beach',()=>{
 for(const berth of [{x:33.05,z:130,yaw:Math.PI/2},{x:31.15,z:142,yaw:Math.PI/2},{x:149,z:178.55,yaw:Math.PI}]){
  assert(innerHullClear(berth,innerSeaTerrain),JSON.stringify(berth));
  const port=land(berth);assert(port,JSON.stringify(berth));
  const p=toContinuousWorld(port.board),[dx,dz]=port.forward;
  assert(walkContinuous(p,dx,dz,.8,null,true,true,true)>.79);assert(walkContinuous(p,-dx,-dz,.8,null,true,true,true)>.79);
  assert(innerShoreBoardable(port,toWindAtlas(p),innerSeaFootWalkable));
 }
});
