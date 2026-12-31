import test from 'node:test';
import assert from 'node:assert/strict';
import {forestChapterStage,advanceForestChapter,validForestProgress,FOREST_DISCOVERY_IDS,FOREST_CONTRACT_FLAG} from '../../game/forest-dungeon-story.mjs';
import {bondInstruments} from '../../game/bond-instruments.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {FOREST_LOCAL_POINTS} from '../../game/forest-dungeon-layout.mjs';
const seen=[...FOREST_DISCOVERY_IDS];
test('the forest promise follows both discoveries, anger victory and the woodcutter agreement exactly once',()=>{
 for(const order of [seen,[...seen].reverse()]){
  assert.equal(forestChapterStage([order[0]]),'observe');assert.equal(forestChapterStage(order),'confront');
  assert.deepEqual(advanceForestChapter(order,'contract'),order);assert.deepEqual(advanceForestChapter(order,'woodcutter-agreement'),order);
  assert.deepEqual(advanceForestChapter(order,'anger-defeat'),order);
  const won=advanceForestChapter(order,'anger-victory');assert.equal(forestChapterStage(won),'woodcutter');assert.deepEqual(advanceForestChapter(won,'anger-victory'),won);
  const agreed=advanceForestChapter(won,'woodcutter-agreement');assert.equal(forestChapterStage(agreed),'contract');assert.deepEqual(advanceForestChapter(agreed,'woodcutter-agreement'),agreed);
  const complete=advanceForestChapter(agreed,'contract');assert.equal(forestChapterStage(complete),'restored');assert.deepEqual(advanceForestChapter(complete,'contract'),complete);
  assert.ok(validForestProgress(complete,31));assert.equal(validForestProgress([FOREST_CONTRACT_FLAG],31),false);assert.equal(validForestProgress(complete,15),false);
  assert.equal(bondInstruments({handled:agreed}).some(p=>p.id==='forest-xylophone'),false);
  assert.deepEqual(bondInstruments({handled:complete}).map(p=>p.id),['forest-xylophone']);
 }
});
test('forest stage can suspend at every milestone; impossible later-stage saves are rejected',()=>{
 const storage=()=>{const data={};return {getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};};
 const state=checkpoint('forest-sanctum',FOREST_LOCAL_POINTS.contract,2);state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu',...seen);
 let ids=state.handled;
 for(const ev of [null,'anger-victory','woodcutter-agreement','contract']){
  if(ev)ids=advanceForestChapter(ids,ev);
  const disk=storage();assert.ok(writeSuspend(disk,{...state,handled:ids}));assert.deepEqual(loadSuspend(disk).handled,ids);
 }
 assert.equal(writeSuspend(storage(),{...state,handled:[...state.handled,FOREST_CONTRACT_FLAG]}),false);
});
