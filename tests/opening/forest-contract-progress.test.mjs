import test from 'node:test';
import assert from 'node:assert/strict';
import {forestChapterStage,advanceForestChapter,validForestProgress,FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG,FOREST_CONTRACT_FLAG} from '../../game/forest-dungeon-story.mjs';
import {bondInstruments} from '../../game/bond-instruments.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {FOREST_LOCAL_POINTS} from '../../game/forest-dungeon-layout.mjs';
const observations=[...FOREST_DISCOVERY_IDS];
const seen=[...observations,FOREST_TESTIMONY_FLAG];
test('the forest promise follows three discoveries, anger victory, woodcutter agreement and renewed boundary exactly once',()=>{
 for(const found of [observations,[...observations].reverse()]){
  assert.equal(forestChapterStage(found),'testimony');assert.deepEqual(advanceForestChapter(found,'anger-victory'),found);
  const order=advanceForestChapter(found,'woodcutter-testimony');
  assert.equal(forestChapterStage([order[0]]),'observe');assert.equal(forestChapterStage(order),'confront');
  assert.deepEqual(advanceForestChapter(order,'contract'),order);assert.deepEqual(advanceForestChapter(order,'woodcutter-agreement'),order);
  assert.deepEqual(advanceForestChapter(order,'anger-defeat'),order);
  const won=advanceForestChapter(order,'anger-victory');assert.equal(forestChapterStage(won),'woodcutter');assert.deepEqual(advanceForestChapter(won,'anger-victory'),won);
  const agreed=advanceForestChapter(won,'woodcutter-agreement');assert.equal(forestChapterStage(agreed),'boundary');assert.deepEqual(advanceForestChapter(agreed,'contract'),agreed);assert.deepEqual(advanceForestChapter(agreed,'woodcutter-agreement'),agreed);
  const boundary=advanceForestChapter(agreed,'boundary-renewed');const complete=advanceForestChapter(boundary,'contract');assert.equal(forestChapterStage(complete),'restored');assert.deepEqual(advanceForestChapter(complete,'contract'),complete);
  assert.ok(validForestProgress(complete,31));assert.equal(validForestProgress([FOREST_CONTRACT_FLAG],31),false);assert.equal(validForestProgress(complete,15),false);
  assert.equal(bondInstruments({handled:agreed}).some(p=>p.id==='forest-xylophone'),false);
  assert.deepEqual(bondInstruments({handled:complete}).map(p=>p.id),['forest-xylophone']);
 }
});
test('forest stage can suspend at every milestone; impossible later-stage saves are rejected',()=>{
 const storage=()=>{const data={};return {getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};};
 const state=checkpoint('forest-sanctum',FOREST_LOCAL_POINTS.contract,2);state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu',...seen);
 let ids=state.handled;
 for(const ev of [null,'anger-victory','woodcutter-agreement','boundary-renewed','contract']){
  if(ev)ids=advanceForestChapter(ids,ev);
  const disk=storage();assert.ok(writeSuspend(disk,{...state,handled:ids}));assert.deepEqual(loadSuspend(disk).handled,ids);
 }
 assert.equal(writeSuspend(storage(),{...state,handled:[...state.handled,FOREST_CONTRACT_FLAG]}),false);
});

test('sacred-site dialogue exposes only the correct next story action and woodcutter is present only for reconciliation',async()=>{
 const {forestLocalStory,forestWoodcutterPresent,forestConfrontation,FOREST_WOODCUTTER_MARKER,FOREST_BOUNDARY_MARKER}=await import('../../game/forest-dungeon-story.mjs');
 const {forestLocalWalkable}=await import('../../game/forest-dungeon-layout.mjs');
 const {windAction,windMarkers}=await import('../../game/wind-field.mjs');
 const sacred='forest-sacred-observe',wood=FOREST_WOODCUTTER_MARKER.id;
 assert.equal(forestLocalStory(sacred,[]).action,undefined);
 assert.equal(forestLocalStory(wood,[]),null);
 assert.equal(forestLocalStory(sacred,seen).action,'confront');
 const event=forestConfrontation(seen);assert.equal(event.id,'forest-anger-quelled');assert.equal(event.repeatable,false);assert.equal(event.zone,'forest-sanctum');
 assert.ok(forestLocalWalkable(event.zone,event.x,event.z,.5));assert.equal(forestConfrontation([]),null);
 const won=advanceForestChapter(seen,'anger-victory');assert.equal(forestConfrontation(won),null);
 assert.equal(forestWoodcutterPresent('forest-sanctum',won),true);assert.equal(forestWoodcutterPresent('woodwork-village',won),false);
 assert.equal(forestLocalStory(sacred,won).action,undefined);
 assert.equal(forestLocalStory(wood,won).action,'woodcutter-agreement');
 assert.ok(forestLocalStory(wood,won).pages.some(([who,line])=>who==='木こり'&&line.includes('神域')));
 assert.ok(forestLocalWalkable('forest-sanctum',FOREST_WOODCUTTER_MARKER.x,FOREST_WOODCUTTER_MARKER.z,.2));
 assert.ok(windMarkers(FOREST_WOODCUTTER_MARKER,'forest-sanctum',won).includes(wood));
 assert.ok(!windMarkers(FOREST_WOODCUTTER_MARKER,'forest-sanctum',seen).includes(wood));
 assert.equal(windAction({x:FOREST_WOODCUTTER_MARKER.x,z:FOREST_WOODCUTTER_MARKER.z+1.1},[0,-1],'forest-sanctum',won)?.id,wood);
 const agreed=advanceForestChapter(won,'woodcutter-agreement');assert.equal(forestLocalStory(sacred,agreed).action,undefined);
 assert.equal(forestLocalStory(FOREST_BOUNDARY_MARKER.id,agreed).action,'boundary-renewed');assert.equal(forestLocalStory(FOREST_BOUNDARY_MARKER.id,won),null);
 assert.ok(forestLocalWalkable('forest-sanctum',FOREST_BOUNDARY_MARKER.x,FOREST_BOUNDARY_MARKER.z,.2));assert.ok(windMarkers(FOREST_BOUNDARY_MARKER,'forest-sanctum',agreed).includes(FOREST_BOUNDARY_MARKER.id));
 const signed=advanceForestChapter(agreed,'boundary-renewed');assert.equal(forestLocalStory(sacred,signed).action,'contract');assert.ok(forestLocalStory(sacred,signed).pages.some(p=>p[2]==='flower-bond'));
 const boundary=advanceForestChapter(agreed,'boundary-renewed');const complete=advanceForestChapter(boundary,'contract');assert.equal(forestLocalStory(sacred,complete).action,undefined);assert.equal(forestWoodcutterPresent('forest-sanctum',complete),false);assert.equal(forestWoodcutterPresent('woodwork-village',complete),true);
});
test('forest terms and verbs use contextual readings rather than isolated kanji',async()=>{
 const {rubySegments,plainText}=await import('../../game/furigana.mjs');
 for(const [text,expected] of [['間伐','かんばつ'],['植林','しょくりん'],['御神木','ごしんぼく'],['木琴','もっきん'],['黒い靄','くろもや'],['手を出さない','てだ'],['守る','まも'],['再び','ふたた'],['持ってお行き','もゆ'],['手に入れた','てい'],['森の外','もりそと'],['流れて','なが'],['結ばれた','むす']]){const p=rubySegments(text);assert.equal(plainText(p),text);assert.equal(p.map(x=>x[1]).join(''),expected,text);}
});

test('two previous observations stay valid but the old logging record is needed before the boss',async()=>{
 const {forestLocalStory,forestConfrontation}=await import('../../game/forest-dungeon-story.mjs');
 const old=['forest-dense-seen','forest-gap-seen'];
 assert.equal(forestChapterStage(old),'observe');assert.equal(forestConfrontation(old),null);assert.ok(validForestProgress(old,31));
 const history=forestLocalStory('forest-work-observe',old);assert.equal(history.flag,'forest-history-seen');assert.ok(history.pages.length>=3);
 assert.equal(forestChapterStage([...old,history.flag]),'testimony');assert.equal(forestLocalStory('forest-work-observe',[...old,history.flag]).flag,null);
});

test('after observing the actual forest, the woodcutter testimony becomes the final prerequisite for confrontation',async()=>{
 const {forestVillageTestimony,forestConfrontation}=await import('../../game/forest-dungeon-story.mjs');
 assert.equal(forestVillageTestimony([]),null);
 assert.equal(forestConfrontation(observations),null);
 assert.ok(forestVillageTestimony(observations).pages.length>=8);
 const heard=advanceForestChapter(observations,'woodcutter-testimony');
 assert.ok(heard.includes(FOREST_TESTIMONY_FLAG));assert.equal(forestVillageTestimony(heard),null);
 assert.ok(forestConfrontation(heard));
 assert.equal(validForestProgress([FOREST_TESTIMONY_FLAG],31),false);
});
