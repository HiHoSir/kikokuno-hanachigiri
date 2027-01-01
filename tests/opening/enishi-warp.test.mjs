import test from 'node:test';
import assert from 'node:assert/strict';
import {ENISHI_LEARNED,ENISHI_VISIT_FLAGS,ENISHI_HERMIT,learnEnishi,enishiHermitPresent,enishiVisit,validEnishiProgress} from '../../game/enishi-progress.mjs';
import {enishiDestinations,planEnishiWarp} from '../../game/enishi-travel.mjs';
import {woodworkVillageWalkable} from '../../game/woodwork-village-layout.mjs';
import {windMarkers} from '../../game/wind-field.mjs';
import {walkable as lakesideWalkable} from '../../game/lakeside.mjs';
import {earthWalkable} from '../../game/earth-journey.mjs';
import {bridgeVillageWalkable,eastPortWalkable} from '../../game/wind-field-model.mjs';
import {SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {enishiSoundSamples} from '../../game/enishi-sound.mjs';
const settled={handled:['forest-contract'],mizuchiResolved:true,earthResolved:true,lakeCrossed:true,windFlags:31,zone:'forest-sanctum'};
const learned={...settled,handled:[...settled.handled,ENISHI_LEARNED]};
test('second hermit appears only after the contract and teaches once',()=>{
 assert.equal(enishiHermitPresent([]),false);assert.equal(enishiHermitPresent(settled.handled),true);
 assert.deepEqual(learnEnishi([]),[]);assert.deepEqual(learnEnishi(settled.handled),learned.handled);
 assert.deepEqual(learnEnishi(learned.handled),learned.handled);
 assert.equal(validEnishiProgress([ENISHI_LEARNED]),false);assert.equal(validEnishiProgress(learned.handled),true);
 assert.ok(SAVED_ENCOUNTER_IDS.includes(ENISHI_LEARNED));for(const id of ENISHI_VISIT_FLAGS)assert.ok(SAVED_ENCOUNTER_IDS.includes(id));
});
test('hermit marker and collision share progress, approach remains accessible',()=>{
 const {x,z,id}=ENISHI_HERMIT,p={x,z:z+.75};
 assert.equal(woodworkVillageWalkable(x,z,.16,[]),true);
 assert.equal(woodworkVillageWalkable(x,z,.16,settled.handled),false);
 assert.equal(woodworkVillageWalkable(p.x,p.z,.16,settled.handled),true);
 assert.ok(!windMarkers(p,'woodwork-village',[]).includes(id));
 assert.ok(windMarkers(p,'woodwork-village',settled.handled).includes(id));
});
test('actual visit tracking is idempotent and ignores dungeons',()=>{
 const got=enishiVisit([], 'lake');assert.equal(got.length,1);assert.deepEqual(enishiVisit(got,'lake'),got);assert.deepEqual(enishiVisit(got,'clay'),got);
});
test('locked and incomplete story cannot select towns; old contract save restores visited towns',()=>{
 assert.deepEqual(enishiDestinations(settled),[]);
 assert.deepEqual(enishiDestinations({...learned,zone:'lake'}).map(x=>x.zone),['earth','bridge-village','east-port','woodwork-village']);
 assert.deepEqual(enishiDestinations(learned).map(x=>x.zone),['lake','earth','bridge-village','east-port','woodwork-village']);
 for(const d of enishiDestinations(learned)) {
  const ok=d.zone==='lake'?lakesideWalkable(d.position.x,d.position.z,.16,true):d.zone==='earth'?earthWalkable('earth',d.position.x,d.position.z,.18,true):d.zone==='bridge-village'?bridgeVillageWalkable(d.position.x,d.position.z,.16):d.zone==='east-port'?eastPortWalkable(d.position.x,d.position.z,.16):woodworkVillageWalkable(d.position.x,d.position.z,.16,learned.handled);
  assert.ok(ok,d.zone+' arrival '+JSON.stringify(d.position));
 }
});
test('warp uses exactly five TP, protects cancellation and blocked casts',()=>{
 const s={...learned,vitals:{hp:100,mp:5},dock:'wind',terrain:()=>({region:'wind'})};
 assert.equal(planEnishiWarp(s,'unknown'),null);assert.equal(planEnishiWarp({...s,indoors:true},'lake'),null);assert.equal(planEnishiWarp({...s,busy:true},'lake'),null);assert.equal(planEnishiWarp({...s,vitals:{hp:100,mp:4}},'lake'),null);
 const result=planEnishiWarp(s,'lake');assert.equal(result.vitals.mp,0);assert.equal(result.vitals.hp,100);assert.equal(s.vitals.mp,5);assert.equal(result.route.map,'lake');
});
test('boat relocates across landmasses, including from sailing and back',()=>{
 const s={...learned,zone:'world',vitals:{hp:100,mp:10},dock:'wind',sailing:true,terrain:()=>({region:'wind'})};
 const result=planEnishiWarp(s,'woodwork-village');assert.equal(result.vessel.dock,'forest');assert.equal(result.vessel.mooring,null);assert.equal(result.sailing,false);
 const back=planEnishiWarp({...s,dock:'forest',zone:'woodwork-village'},'east-port');assert.equal(back.vessel.dock,'wind');assert.equal(back.sailing,false);
});
test('original SE pair is distinct, bounded, smoothly tapered',()=>{
 const a=enishiSoundSamples(24000,'depart'),b=enishiSoundSamples(24000,'arrive');
 for(const x of [a,b]){assert.ok(x.length>12000&&x.length<48000);assert.ok(Math.max(...x.map(Math.abs))>.05);assert.ok(Math.max(...x.map(Math.abs))<.9);assert.ok(Math.abs(x[0])<.002&&Math.abs(x.at(-1))<.002);}
 assert.notDeepEqual(a,b);
});
test('old checkpoint resumes, learned and visited flags survive the actual suspend schema',async()=>{
 const {checkpoint}=await import('../../tools/party-qa-fixtures.mjs');
 const {FOREST_DISCOVERY_IDS,FOREST_CHAPTER_FLAGS}=await import('../../game/forest-dungeon-story.mjs');
 const {writeSuspend,loadSuspend}=await import('../../game/suspend.mjs');
 const p=checkpoint('woodwork-village',{x:ENISHI_HERMIT.x,z:ENISHI_HERMIT.z+.75},2);
 p.windFlags=31;p.innerVesselDock='forest';p.handled.push('wind-tengu','woodwork-intro',...FOREST_DISCOVERY_IDS,...FOREST_CHAPTER_FLAGS);
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 assert.ok(writeSuspend(storage,p));assert.ok(loadSuspend(storage));
 p.handled=enishiVisit(learnEnishi(p.handled),'woodwork-village');
 assert.ok(writeSuspend(storage,p));const saved=loadSuspend(storage);
 assert.ok(saved.handled.includes(ENISHI_LEARNED));assert.ok(saved.handled.includes('enishi-visited:woodwork-village'));assert.equal(saved.innerVesselDock,'forest');
});
