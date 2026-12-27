import test from 'node:test';
import assert from 'node:assert/strict';
import {windTerrain,toContinuousWorld,continuousWalkable,walkContinuous,windFloor,eastPortWalkable} from '../../game/wind-field-model.mjs';
import {VESSELS,canBoardVessel} from '../../game/sea-vessel-stage.mjs';
import {INNER_PORTS,innerHullClear,steerInner,innerPortAt,innerBoatFrame} from '../../game/inner-sea-route.mjs';
const terrain=p=>windTerrain(p.x,p.z);
test('actual berth and walkable pier anchors are separate and a full inner voyage can be steered in both directions',()=>{
 for(const p of Object.values(INNER_PORTS)){
  assert.ok(innerHullClear(p.berth,terrain,2),p.id);
  assert.equal(innerPortAt(p.berth,terrain,2)?.id,p.id);
  assert.equal(terrain(p.berth).kind,'sea');
  assert.ok(p.id==='wind'?eastPortWalkable(p.board.x,p.board.z):continuousWalkable(...Object.values(toContinuousWorld(p.board)),.16,true,true,true));
 }
 for(const [a,b] of [[INNER_PORTS.wind,INNER_PORTS.forest],[INNER_PORTS.forest,INNER_PORTS.wind]]){
  const s={...a.berth};for(let i=0;i<100&&Math.hypot(s.x-b.berth.x,s.z-b.berth.z)>1;i++)assert.ok(steerInner(s,b.berth.x-s.x,b.berth.z-s.z,.35,terrain,2)>0);
  assert.equal(innerPortAt(s,terrain,2)?.id,b.id);
 }
});
test('the forest pier can be walked to dry ground and back at the actual shared height',()=>{
 const a=toContinuousWorld(INNER_PORTS.forest.board),b=toContinuousWorld(INNER_PORTS.forest.land),p={...a};
 const d=b.x-a.x;assert.ok(walkContinuous(p,1,0,d,null,true,true,true)>d-.02);
 assert.ok(Math.hypot(p.x-b.x,p.z-b.z)<.03);assert.ok(walkContinuous(p,-1,0,d,null,true,true,true)>d-.02);
 assert.ok(Math.hypot(p.x-a.x,p.z-a.z)<.03);
});
test('every moving hull footprint stays inside real inner sea, not on reef, land, outer sea or over capacity',()=>{
 const s={...INNER_PORTS.wind.berth};
 assert.equal(canBoardVessel(VESSELS.inner,3),false);
 assert.equal(steerInner(s,1,0,.5,terrain,3),0);
 for(let i=0;i<150;i++){steerInner(s,0,-1,.5,terrain,2);assert.ok(innerHullClear(s,terrain,2));}
 assert.ok(s.z>=43);
 const f=innerBoatFrame(INNER_PORTS.wind.berth);assert.ok(Math.hypot(f.hero.x-f.passenger.x,f.hero.z-f.passenger.z)>2);
 assert.equal(f.passenger.seated,true);
 assert.ok(f.hero.y>-.3&&f.passenger.y>-.3);
});
import {writeSuspend,loadSuspend,writeRecord,loadRecord} from '../../game/suspend.mjs';
import {createShirotaeProgress} from '../../game/shirotae-growth.mjs';
test('a real wind-bond save resumes afloat at exact boat position, and a forest landing resumes without teleporting west',()=>{
 const p={x:245,z:53.7,yaw:Math.PI/2},h=toContinuousWorld(innerBoatFrame(p).hero),map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const save={zone:'world',x:h.x,z:h.z,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,windFlags:31,shirotaeProgress:createShirotaeProgress(),heart:150,money:100,handled:['mizuchi-boss','earth-guardian','wind-tengu'],innerSail:p};
 assert.ok(writeSuspend(storage,save));assert.deepEqual(loadSuspend(storage),save);
 assert.ok(writeRecord(storage,save));assert.deepEqual(loadRecord(storage),save);
 assert.equal(writeSuspend(storage,{...save,innerSail:{...p,z:25}}),false);
 assert.equal(writeSuspend(storage,{...save,windFlags:15}),false);
 const land=toContinuousWorld(INNER_PORTS.forest.board),ashore={...save,x:land.x,z:land.z,innerVesselDock:'forest'};delete ashore.innerSail;
 assert.ok(writeSuspend(storage,ashore));assert.deepEqual(loadSuspend(storage),ashore);
 assert.equal(continuousWalkable(land.x,land.z,.16,true,true,false),false);
});
