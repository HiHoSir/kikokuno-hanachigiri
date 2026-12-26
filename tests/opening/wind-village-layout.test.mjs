import test from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGE_VILLAGE,bridgeVillageBlocks,bridgeVillagePathDistance,bridgeVillageDoorContact,bridgeVillageClearance} from '../../game/wind-village-layout.mjs';
import {windTerrain} from '../../game/wind-field-model.mjs';
const {plots,paths}=BRIDGE_VILLAGE;
test('bridge settlement has six distinct buildings, especially armory and inn',()=>{
 assert.equal(plots.length,6);assert.equal(new Set(plots.map(p=>p.id)).size,6);
 assert.ok(plots.some(p=>p.kind==='gear'));assert.ok(plots.some(p=>p.kind==='inn'));assert.ok(plots.some(p=>p.kind==='tea'));
 for(const p of plots) for(const dx of [-p.w/2,p.w/2])for(const dz of [-p.d/2,p.d/2])assert.ok(windTerrain(p.x+dx,p.z+dz).shore>1.1,p.id+' corner on land');
});
test('all door approaches share directed lines with carpentry front, and are not blocked',()=>{
 for(const p of plots){
  const {door:d}=p;
  assert.equal(d.x,p.x+p.w*.2);
  assert.ok(bridgeVillageClearance(d));
  for(const dx of [-.25,0,.25]){
   const from={x:d.x+dx,z:d.front+.75},to={x:d.x+dx,z:d.front+.30};
   assert.equal(bridgeVillageDoorContact(from,to)?.id,p.id);
   assert.equal(bridgeVillageDoorContact(to,from),undefined);
   assert.equal(bridgeVillageBlocks(from,.16),false);
   assert.ok(bridgeVillagePathDistance(from)<1.5,p.id+' path');
  }
 }
});
test('plots do not overlap and existing road remains unblocked',()=>{
 for(const p of plots)for(const q of plots)if(p!==q)assert.ok(Math.abs(p.x-q.x)>(p.w+q.w)/2+.7||Math.abs(p.z-q.z)>(p.d+q.d)/2+.7,p.id+' '+q.id);
 for(const path of paths)for(const p of path)assert.ok(windTerrain(p.x,p.z).shore>.55);
 for(let i=0;i<=100;i++){const t=i/100,p={x:186+5*t,z:126-15*t};assert.equal(bridgeVillageBlocks(p,.35),false,'road obstructed '+JSON.stringify(p));}
});
test('every outdoor door is reachable with small ground-to-sill step',async()=>{
 const {windFloor,bridgeVillageWalkable}=await import('../../game/wind-field-model.mjs');
 for(const p of plots){
  let top=windFloor(p);
  for(const dx of [-p.w/2,p.w/2])for(const dz of [-p.d/2,p.d/2])top=Math.max(top,windFloor({x:p.x+dx,z:p.z+dz}));
  assert.ok(top-windFloor(p.door)<.50,p.id+' foundation too tall');
  assert.ok(bridgeVillageWalkable(p.door.x,p.door.z,.16),p.id+' door approach not walkable');
 }
});
test('villagers stand outside paths and doors without duplicate ids',async()=>{
 const {BRIDGE_VILLAGE_PEOPLE}=await import('../../game/wind-village-layout.mjs');
 const {windTerrain}=await import('../../game/wind-field-model.mjs');
 assert.equal(new Set(BRIDGE_VILLAGE_PEOPLE.map(n=>n.id)).size,4);
 for(const n of BRIDGE_VILLAGE_PEOPLE){
  assert.ok(windTerrain(n.x,n.z).shore>1);
  assert.ok(plots.every(p=>Math.abs(p.x-n.x)>p.w/2+.2||Math.abs(p.z-n.z)>p.d/2+.2),n.id);
  assert.ok(plots.every(p=>Math.hypot(p.door.x-n.x,p.door.z-n.z)>.9),n.id+' entrance blocked');
 }
});
