import test from 'node:test';
import assert from 'node:assert/strict';
import {ENEMIES,SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {commandEnabled,commandChoice} from '../../game/field-commands.mjs';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
import {MIZUCHI_LOOK,PIER_LOOK,walkable,WATER,flow,lakeWaterLevel} from '../../game/lakeside.mjs';

test('蛟 is a boss and cannot be fled from, but ordinary enemies can',()=>{
 const vitals={hp:42,mp:15,items:2},hero={hp:42,mp:15,atk:14,def:9,speed:13};
 for(const name of ['frog','mizuchi']){
  const e=ENEMIES[name];assert.ok(e);
  const enter=dispatch(start(),{type:'encounter',setup:{hero,enemy:e,vitals}},0);
  const ready=dispatch(enter,{type:'tick'},2000);
  assert.equal(ready.mode,'ready');
  assert.equal(ready.boss,name==='mizuchi');
  assert.equal(commandEnabled(ready,'flee'),name==='frog');
  if(name==='mizuchi'){assert.equal(commandChoice('root','flee',ready),null);assert.equal(dispatch(ready,{type:'flee'},2100),ready);}
 }
});
test('蛟 victory rewards heart and money only once through the existing non-repeatable ID',()=>{
 assert.ok(SAVED_ENCOUNTER_IDS.includes('mizuchi-boss'));
 assert.ok(battleReward(0,'mizuchi','win').gain>9);
 assert.ok(travelProceeds(0,'mizuchi','win').gain>9);
 assert.equal(battleReward(0,'mizuchi','lose').gain,0);
 assert.equal(travelProceeds(0,'mizuchi','lose').gain,0);
});
test('completed flower bond survives suspension and old state is not opened implicitly',()=>{
 const data=new Map(),disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={zone:'lake',x:MIZUCHI_LOOK.x,z:MIZUCHI_LOOK.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 assert.ok(writeSuspend(disk,base));assert.equal(loadSuspend(disk).mizuchiResolved,undefined);
 assert.ok(writeSuspend(disk,{...base,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss']}));
 assert.equal(loadSuspend(disk).mizuchiResolved,true);
 assert.equal(writeSuspend(disk,{...base,mizuchiResolved:'yes'}),false);
 assert.equal(writeSuspend(disk,{...base,mizuchiResolved:true}),false);
});
test('restored water is near the old waterline and the reverse current stops, while the pier remains accessible',()=>{
 assert.equal(lakeWaterLevel(false),WATER);
 assert.ok(lakeWaterLevel(true)>WATER+.65);
 assert.ok(lakeWaterLevel(true)<1.29);
 assert.ok(flow(0,false)<0);
 assert.ok(flow(0,true)>0);
 assert.ok(walkable(PIER_LOOK.x,PIER_LOOK.z,.16,true));
});

test('actual lake scene raises lake surface and boat together and returns them for old saves',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const scene=new T.Scene(),stage=buildLakeside(scene,true,true,false);
 const hull=scene.getObjectByName('lake-moored-boat'),water=scene.getObjectByName('lake-water-level');
 assert.ok(hull&&water);
 stage.update(2,false,null,null,null,0,null,2,false,true);
 assert.ok(Math.abs(hull.position.y-lakeWaterLevel(true))<.02);
 assert.ok(Math.abs(water.position.y-(lakeWaterLevel(true)-WATER))<.001);
 stage.update(3,false,null,null,null,0,null,3,false,false);
 assert.ok(Math.abs(hull.position.y-WATER)<.02);
 assert.equal(water.position.y,0);
});

test('return journey only unlocks after redemption and both portals reach a walkable destination',async()=>{
 const {mirrorJourney,restoredPass,VALLEY_MIRROR_RETURN}=await import('../../game/mirror-journey.mjs');
 const {ISLAND_GATE,islandAction,islandWalkable}=await import('../../game/hanagasumino-return.mjs');
 const {canWalk}=await import('../../game/world.mjs');
 assert.equal(mirrorJourney('valley',false),null);
 assert.equal(mirrorJourney('island',false),null);
 const out=mirrorJourney('valley',true),back=mirrorJourney('tenyo',true);
 const {shrineWalkable}=await import('../../game/tenyo-sanctum.mjs');
 assert.equal(out.map,'tenyo');assert.ok(shrineWalkable(out.position.x,out.position.z));assert.equal(islandAction(ISLAND_GATE).id,'island-mirror');
 assert.equal(back.map,'valley');assert.ok(canWalk(back.position.x,back.position.z));
 assert.equal(restoredPass('world',{id:'overland-return',map:'field'},false).map,'field');
 assert.equal(restoredPass('world',{id:'overland-return',map:'field'},true).map,'valley');
 assert.equal(restoredPass('valley',{map:'field'},true).map,'world');
 assert.ok(canWalk(VALLEY_MIRROR_RETURN.x,VALLEY_MIRROR_RETURN.z));
});

test('a restored island can be recorded and resumed, but an old locked save cannot enter it',async()=>{
 const {ISLAND_START}=await import('../../game/hanagasumino-return.mjs');
 const {writeRecord,loadRecord}=await import('../../game/suspend.mjs');
 const map=new Map(),disk={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const base={zone:'island',x:ISLAND_START.x,z:ISLAND_START.z,face:[...ISLAND_START.face],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 assert.equal(writeRecord(disk,base),false);
 const restored={...base,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss']};
 assert.ok(writeRecord(disk,restored));assert.deepEqual(loadRecord(disk),restored);
});

test('the water attack only appears during its beat and safely collapses after impact',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {mountMizuchiWaterStrike}=await import('../../game/mizuchi-water-strike.mjs');
 const scene=new T.Scene(),update=mountMizuchiWaterStrike(scene),wave=scene.getObjectByName('mizuchi-water-strike'),foam=scene.getObjectByName('mizuchi-water-foam');
 const origin={x:-29.2,z:-2},hero={x:-29.2,z:1.85},impact=750;
 update(0,impact,origin,hero,2.35,3.2);assert.equal(wave.visible,false);
 update(impact,impact,origin,hero,2.35,3.2);assert.equal(wave.visible,true);assert.equal(foam.visible,true);
 const pos=wave.geometry.getAttribute('position'),base=Array.from(pos.array),height=Math.max(...base.filter((_,i)=>i%3===1));
 assert.ok(base.every(Number.isFinite));assert.ok(height>3.45);
 update(impact+220,impact,origin,hero,2.35,3.2);
 assert.ok(Math.max(...Array.from(pos.array).filter((_,i)=>i%3===1))<height);
 update(impact+300,impact,origin,hero,2.35,3.2);assert.equal(wave.visible,false);
});
