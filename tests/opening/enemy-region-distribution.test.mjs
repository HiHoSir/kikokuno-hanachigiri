import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseHabitatEnemy,RARE_ENCOUNTERS} from '../../game/encounter-habitats.mjs';
import {windFormation} from '../../game/wind-enemies.mjs';
import {windEncounterSite,windEncounterSafe} from '../../game/wind-field.mjs';
import {windTerrain} from '../../game/wind-field-model.mjs';
import * as T from '../../game/assets/three.mjs';
import {buildWindField} from '../../game/wind-field-scene.mjs';
function weights(region,habitat){
 const counts={};
 for(let i=0;i<100;i++){
  const id=chooseHabitatEnemy(region,habitat,()=> (i+.5)/100);
  counts[id]=(counts[id]??0)+1;
 }
 return counts;
}
test('mine-country territory prioritizes earth creatures rather than rescaling early species',()=>{
 assert.deepEqual(weights('east','grass'),{tanuki:40,moguri:50,susuki:10});
 assert.deepEqual(weights('east','wood'),{tanuki:45,kodama:20,moguri:35});
 assert.deepEqual(weights('east','cliff'),{nurikabe:60,moguri:40});
});
test('wind corridor retains more shared species, while the wind island favors native species',()=>{
 assert.deepEqual(weights('corridor','grass'),{weasel:45,tanuki:25,susuki:20,windWoman:10});
 assert.deepEqual(weights('corridor','wood'),{weasel:40,windWoman:30,kodama:20,tanuki:10});
 assert.deepEqual(weights('corridor','cliff'),{gecko:45,nurikabe:25,kite:20,windWoman:10});
 assert.deepEqual(weights('wind','grass'),{weasel:60,windWoman:20,tanuki:10,susuki:10});
 assert.deepEqual(weights('wind','wood'),{weasel:40,windWoman:40,kodama:15,tanuki:5});
 assert.deepEqual(weights('wind','cliff'),{gecko:50,kite:30,nurikabe:10,windWoman:10});
});
test('freshwater pools retain regional species and exclude the seaside shell dweller',()=>{
 assert.deepEqual(weights('field','water'),{crab:45,frog:15,kawahime:40});
 assert.deepEqual(weights('world','water'),{crab:55,kawahime:45});
 assert.deepEqual(weights('lakeApproach','water'),weights('world','water'));
 assert.deepEqual(weights('lakeApproach','coast'),weights('world','coast'));
 assert.deepEqual(weights('lakeApproach','cliff'),weights('world','cliff'));
 assert.deepEqual(weights('east','water'),{kawahime:70,crab:30});
 assert.deepEqual(weights('clay','water'),{redCrab:45,kawahime:55});
 for(const region of ['wind','corridor']) assert.deepEqual(weights(region,'water'),{kite:57,kawahime:43});
 assert.deepEqual(weights('forest','water'),{forestSnake:40,sawaHime:48,kawahime:12});
 // Neither the primary enemy nor a second member may introduce a maritime
 // hermit crab at an inland river. Actual coastal pools still retain it.
 for(const region of ['wind','corridor','forest']){
  const freshwater=Object.keys(weights(region,'water'));
  assert.ok(!freshwater.includes('hermit'));
  assert.ok(Object.hasOwn(weights(region,'coast'),'hermit'));
  for(const lead of freshwater)for(let i=0;i<20;i++){
   let calls=0;const pair=windFormation(lead,'water',true,()=>calls++===0?0:i/20,region);
   assert.ok(!pair.includes('hermit'),region+' '+pair.join(','));
  }
 }
});
test('both wind-area habitat paths select actual reachable distinct regional populations',()=>{
 const seen={corridor:new Set(),wind:new Set()},stage=buildWindField(new T.Scene(),true,null);
 // Sample reachable wild clearings, not only protected village/bridge gates.
 // Actual terrain + scenery collision are used, including the swept spawn checks.
 for(const [region,hero,headings] of [
  ['corridor',{x:162,z:152},[[1,0]]],
  ['wind',{x:205,z:46},[[0,1]]],
  ['wind',{x:205,z:47.5},[[1,0],[-1,0],[0,1]]]
 ])for(const heading of headings)for(const roll of [.05,.45,.75,.97]){
  assert.equal(windTerrain(hero.x,hero.z).region,region);
  assert.equal(windEncounterSafe(hero),false);
  const event=windEncounterSite(hero,heading,{...stage,random:()=>roll,handled:RARE_ENCOUNTERS.map(r=>r.id),joined:false});
  if(!event||!event.habitat)continue;
  const located=windTerrain(event.x,event.z).region;
  if(!seen[located])continue;
  assert.equal(event.rosterRegion,located);
  assert.ok(Object.hasOwn(weights(located,event.habitat),event.enemy),JSON.stringify(event));
  seen[located].add(event.enemy);
 }
 assert.ok(seen.corridor.size>=3,'corridor roster not reached: '+[...seen.corridor]);
 assert.ok(seen.wind.size>=3,'island roster not reached: '+[...seen.wind]);
});
test('paired formations still use compatible species and do not alter the leader identity',()=>{
 for(const region of ['corridor','wind'])for(const habitat of ['grass','wood','cliff','water'])for(const lead of Object.keys(weights(region,habitat))){
  const solo=windFormation(lead,habitat,false,()=>0,region);
  const paired=windFormation(lead,habitat,true,()=>0,region);
  assert.deepEqual(solo,[lead]);assert.equal(paired[0],lead);assert.equal(paired.length,2);
 }
});

test('coastal pools exclude freshwater yokai for every region and paired formation',()=>{
 const forbidden=new Set(['frog','kawahime','sawaHime','mirrorSpirit','redCrab']);
 for(const region of ['field','world','lakeApproach','east','corridor','wind','forest']){
  const coast=Object.keys(weights(region,'coast'));
  assert.ok(coast.some(id=>['crab','hermit','kite'].includes(id)),region);
  for(const id of coast){
   assert.ok(!forbidden.has(id),region+': '+id);
   if(['wind','corridor','forest'].includes(region))for(let i=0;i<20;i++){
    let calls=0;for(const member of windFormation(id,'coast',true,()=>calls++===0?0:i/20,region))assert.ok(!forbidden.has(member),region+': '+member);
   }
  }
 }
 assert.ok(Object.hasOwn(weights('field','water'),'kawahime'));
 assert.ok(Object.hasOwn(weights('forest','water'),'sawaHime'));
});
