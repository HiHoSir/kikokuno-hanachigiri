import test from 'node:test';
import assert from 'node:assert/strict';
import {SAWANE_HOUSE,SAWANE_ROOM,SAWANE_PRIMARY,SAWANE_VERANDA,makeSawanePlan} from '../../game/sawane-house-layout.mjs';
import {house,canWalk} from '../../game/world.mjs';
import {roomPlotFor,crossedRoomEntrance,roomExteriorPoint} from '../../game/room-entrances.mjs';

test('approved house retains the front and expands only its rear, with separate real ground and veranda doors',()=>{
 assert.deepEqual(house,SAWANE_HOUSE);assert.equal(house.w,7.7);assert.equal(house.d,4.8);
 assert.ok(Math.abs(house.z+house.d/2+8.55)<1e-9);
 assert.ok(SAWANE_PRIMARY.x<SAWANE_VERANDA.x);
 for(const p of [SAWANE_PRIMARY,SAWANE_VERANDA]){
  assert.ok(canWalk(p.x,p.line+.08));
  assert.equal(crossedRoomEntrance('valley',{x:p.x,z:p.line+.10},{x:p.x,z:p.line-.08})?.portal,p.key);
  assert.equal(crossedRoomEntrance('valley',{x:p.x,z:p.line-.08},{x:p.x,z:p.line+.10}),undefined);
  assert.ok(canWalk(roomExteriorPoint('valley',SAWANE_ROOM,p.key).x,roomExteriorPoint('valley',SAWANE_ROOM,p.key).z));
 }
 assert.equal(roomPlotFor('valley',SAWANE_ROOM).id,SAWANE_ROOM);
});
test('the true dirt-floor entry reaches the stove, raised living, bedroom, and shoji threshold without crossing furniture or walls',()=>{
 const p=makeSawanePlan();
 assert.ok(p.clear(...p.spawn));assert.equal(p.level(...p.spawn),0);
 assert.equal(p.level(355,330),35);assert.equal(p.level(385,135),35);
 for(const [a,b] of [[p.spawn,[130,145]],[[130,337],[380,337]],[[380,337],[380,155]],[[380,337],[380,470]]]){
  assert.ok(p.path(...a,...b).length,JSON.stringify({a,b}));
 }
 assert.equal(p.clear(130,62),false,'kamado');
 assert.equal(p.clear(265,165),false,'doma / bedroom wall');
 assert.equal(p.clear(530,225),false,'bedroom partition');
 assert.equal(p.clear(100,530),false,'no veranda on dirt side');assert.equal(p.clear(377,535),false,'veranda belongs to exterior');
});

test('old outdoor coordinates near the enlarged rear can be recovered; new indoor saves preserve the room and pose', async()=>{
 const {SUSPEND_KEY,loadSuspend,writeSuspend}=await import('../../game/suspend.mjs');
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const story={zone:'valley',face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true};
 store.setItem(SUSPEND_KEY,JSON.stringify({...story,version:1,x:8,z:-12.95}));
 const migrated=loadSuspend(store);
 assert.ok(migrated&&canWalk(migrated.x,migrated.z));assert.equal(migrated.teaState,'examined');
 const outside=roomExteriorPoint('valley',SAWANE_ROOM,'primary');
 const record={...story,...outside,interior:{id:SAWANE_ROOM,x:377,z:535,heading:Math.PI}};
 assert.equal(writeSuspend(store,record),true);
 assert.deepEqual(loadSuspend(store)?.interior,record.interior);
});

test('a narrow lintel at the head fades without making the wall shorter or moving the camera', async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {INTERIOR_OCCLUSION_HEIGHTS}=await import('../../game/interior-structure.mjs');
 const {createForegroundClearance}=await import('../../game/foreground-clearance.mjs');
 const beam=new T.Mesh(new T.BoxGeometry(2,.12,.12),new T.MeshBasicMaterial());
 beam.position.set(0,1.49,1);
 const cam=new T.OrthographicCamera(-3,3,3,-3,.1,30);
 cam.position.set(0,1.49,10);cam.lookAt(0,1.49,0);cam.updateMatrixWorld();
 const clear=createForegroundClearance([beam],{soft:true,samples:INTERIOR_OCCLUSION_HEIGHTS});
 clear(1,cam,[{x:0,z:0}],()=>0);
 assert.equal(beam.material.transparent,true);assert.ok(beam.material.opacity<.5);
 assert.equal(beam.position.y,1.49);
});
