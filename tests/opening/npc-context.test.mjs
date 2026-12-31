import test from 'node:test';
import assert from 'node:assert/strict';
import {roomResidents} from '../../game/runtime/lake-interior-3d/residents.mjs';
import {roomPlotsFor,roomTemplateFor} from '../../game/room-entrances.mjs';
import {lakeResidentsFor} from '../../game/lake-residents.mjs';
import {EARTH_RESIDENTS} from '../../game/earth-journey.mjs';
import {BRIDGE_VILLAGE_PEOPLE} from '../../game/wind-village-layout.mjs';
import {EAST_PORT_PEOPLE} from '../../game/east-port-layout.mjs';
import {WOODWORK_PEOPLE} from '../../game/woodwork-village-layout.mjs';
import {WARDROBES} from '../../game/runtime/lake-interior-3d/wardrobes.mjs';
const zones=['valley','lake','earth','bridge-village','east-port','woodwork-village'];
test('all real room instances have distinct residents and a matching wardrobe, with no foreign fallback',()=>{
 const outside=[...lakeResidentsFor(true),...EARTH_RESIDENTS,...BRIDGE_VILLAGE_PEOPLE,...EAST_PORT_PEOPLE,...WOODWORK_PEOPLE];
 const ids=new Set(outside.map(n=>n.id));
 assert.equal(ids.size,outside.length,'outdoor roles are unique');
 assert.equal(zones.flatMap(roomPlotsFor).length,31);
 for(const zone of zones)for(const p of roomPlotsFor(zone)){
  const id=roomTemplateFor(zone,p.id);
  const cast=roomResidents(id,false,zone,p.id);
  assert.equal(cast.length,['gear','sawane-home'].includes(id)?0:1,zone+'/'+p.id);
  for(const npc of cast){
   assert.ok(!ids.has(npc.id),zone+'/'+p.id+' duplicates '+npc.id);
   ids.add(npc.id);
   assert.equal(WARDROBES[npc.wardrobe]?.asset,npc.asset,npc.id);
  }
 }
 assert.deepEqual(roomResidents('tea',false,'unregistered','tea'),[]);
 assert.deepEqual(roomResidents('tea',false,'woodwork-village','unregistered'),[]);
});
test('the lake traveller moves on, but a different guest remains in the earth inn',()=>{
 const lake=roomResidents('inn',false,'lake','inn')[0];
 assert.ok(lake);
 assert.equal(roomResidents('inn',true,'lake','inn').length,0);
 const [earth]=roomResidents('inn',true,'earth','inn');
 assert.ok(earth);
 assert.notEqual(earth.id,lake.id);
 assert.doesNotMatch(earth.line,/湖の向こう|水が戻る/);
});
test('room conversation reads actual current story phase; generic conversation remains available',()=>{
 const before={mizuchiResolved:false,earthResolved:false,windFlags:0};
 const after={mizuchiResolved:true,earthResolved:true,windFlags:31};
 for(const [zone,id,instance] of [['lake','tea','tea'],['lake','home','home'],['earth','tea','tea'],['earth','inn','inn'],['bridge-village','inn','bridge-inn'],['bridge-village','home','bridge-keeper-home'],['bridge-village','plaster-home','bridge-home-b']]){
  const [a]=roomResidents(id,false,zone,instance,before),[b]=roomResidents(id,false,zone,instance,after);
  assert.equal(a.id,b.id);
  assert.notEqual(a.line,b.line,zone+'/'+instance);
 }
});
test('outdoor wind narrative changes after restoration without losing the traveller rumor',async()=>{
 const {windRoadDialogue}=await import('../../game/npc-narrative.mjs');
 const before={windFlags:7,handled:[]},after={windFlags:31,handled:[]};
 assert.notDeepEqual(windRoadDialogue('bridge-rope-worker',before),windRoadDialogue('bridge-rope-worker',after));
 assert.deepEqual(windRoadDialogue('wind-traveler',before),windRoadDialogue('wind-traveler',after));
 assert.notDeepEqual(windRoadDialogue('wind-traveler',after),windRoadDialogue('wind-traveler',{...after,handled:['rare-waraji-spirit']}));
});
test('service identity is based on actual building, not the shared room template',async()=>{
 const {roomServiceIdentity}=await import('../../game/npc-narrative.mjs');
 const people=new Set();
 for(const zone of zones)for(const p of roomPlotsFor(zone)){
  const id=roomTemplateFor(zone,p.id);
  if(!['inn','tea','gear'].includes(id))continue;
  const service=roomServiceIdentity(zone,p.id,id);
  assert.ok(service);
  assert.ok(!people.has(service.id),service.id);people.add(service.id);
  assert.equal(service.title,p.title);
 }
});
test('staff palettes distinguish locations and preserve chain apron, skin and transparent pixels',async()=>{
 const {roomStaffProfile,tintStaffAtlas}=await import('../../game/runtime/lake-interior-3d/staff-identity.mjs');
 const lake=roomStaffProfile('lake','tea','tea',0),earth=roomStaffProfile('earth','tea','tea',0),goods=roomStaffProfile('bridge-village','bridge-tool-shop','tea',0);
 assert.notEqual(lake.id,earth.id);
 assert.notDeepEqual(lake.hair,earth.hair);
 assert.equal(earth.cloth,null);
 assert.ok(goods.cloth);
 const w=96,h=144,p=new Uint8ClampedArray(w*h*4);
 const pixel=(x,y)=>p.subarray((y*w+x)*4,(y*w+x)*4+4);
 pixel(48,36).set([75,55,48,255]);pixel(48,51).set([217,174,134,255]);pixel(48,100).set([100,120,75,255]);pixel(0,0).set([255,2,3,0]);
 const before=p.slice();
 tintStaffAtlas(p,w,h,earth);
 assert.notDeepEqual(pixel(48,36),before.subarray((36*w+48)*4,(36*w+48)*4+4));
 assert.deepEqual(pixel(48,51),before.subarray((51*w+48)*4,(51*w+48)*4+4));
 assert.deepEqual(pixel(48,100),before.subarray((100*w+48)*4,(100*w+48)*4+4));
 assert.deepEqual(pixel(0,0),before.subarray(0,4));
});
test('returning to Sawane no longer repeats the opening hint after the lake is restored',async()=>{
 const {sawaneReturnDialogue}=await import('../../game/npc-narrative.mjs');
 assert.equal(sawaneReturnDialogue('farmer',{}),null);
 const lake={mizuchiResolved:true},wind={...lake,lakeCrossed:true,earthResolved:true,windFlags:31};
 for(const id of ['farmer','host']){
  assert.ok(sawaneReturnDialogue(id,lake)?.length);
  assert.notDeepEqual(sawaneReturnDialogue(id,lake),sawaneReturnDialogue(id,wind));
 }
});
test('general goods stores do not inherit a tea-shop cook or cooking fixtures',async()=>{
 const {roomStaffEntries,roomMerchandiseProps}=await import('../../game/runtime/lake-interior-3d/staff-identity.mjs');
 const {teaHouseRoom,renderTeaHouseProp}=await import('../../game/tea-house-props.mjs');
 const {makePlans}=await import('../../game/runtime/lake-interior-3d/plans.mjs');
 const {readFileSync}=await import('node:fs');
 const homes=JSON.parse(readFileSync(new URL('../../game/runtime/home-study/plans.json',import.meta.url)));
 const tea=makePlans(homes.fish,homes).tea;
 assert.equal(roomStaffEntries(tea,'lake','tea').length,2);
 for(const [zone,room] of [['bridge-village','bridge-tool-shop'],['east-port','east-port-shop'],['woodwork-village','woodwork-goods']]){
  assert.equal(roomStaffEntries(tea,zone,room).length,1);
  assert.equal(teaHouseRoom(tea,room),false,room+' must not draw tea signage or snacks');
  assert.equal(renderTeaHouseProp({type:'counter',plan:tea,instanceId:room}),false);
  const props=roomMerchandiseProps(tea,zone,room);
  assert.ok(!props.some(p=>['grill','pot','stove','tea-table'].includes(p[0])));
  assert.deepEqual(props.map(p=>p.slice(1)),tea.props.map(p=>p.slice(1)));
 }
 assert.equal(roomMerchandiseProps(tea,'earth','tea'),tea.props);
});
test('distinct outdoor jobs do not borrow the same visible costume, except the scripted lake-to-earth traveller',async()=>{
 const {outdoorWardrobeId}=await import('../../game/runtime/lake-interior-3d/wardrobes.mjs');
 const all=[...EARTH_RESIDENTS,...BRIDGE_VILLAGE_PEOPLE,...EAST_PORT_PEOPLE,...WOODWORK_PEOPLE];
 const ids=new Set();
 for(const person of all){
  const id=outdoorWardrobeId(person);
  assert.ok(WARDROBES[id],person.id);
  assert.equal(WARDROBES[id].asset,person.geometryAsset??person.asset);
  assert.ok(!ids.has(id),person.id);ids.add(id);
 }
 assert.equal(outdoorWardrobeId(EARTH_RESIDENTS.find(n=>n.id==='earth-traveller')),'inn-traveller');
 const traveler=outdoorWardrobeId(BRIDGE_VILLAGE_PEOPLE.find(n=>n.id==='wind-traveler'));
 assert.notEqual(traveler,'inn-traveller');
 assert.ok(WARDROBES[traveler].travellerKit);
});
